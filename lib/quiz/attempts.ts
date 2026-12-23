import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { delfPoints, estimateBand, markParts, countCorrect, type Marked } from "./grade";
import { answerKey } from "./keys";
import { findQuiz, pickParts, type Quiz } from "./tests";
import type { Answers } from "./types";

export type AttemptRow = {
  id: number; test_id: string; part: number | null; answers: Answers; minutes: number; created_at: string;
};
export type Attempt = AttemptRow & {
  test: Quiz; marks: Marked[]; correct: number; band: number | null; points: number | null;
};
export const ATTEMPT = "id, test_id, part, answers, minutes, created_at";

/** Câu người học báo sai được lưu trong bảng marks, dạng "bo-cau:l1:12", và không tính vào điểm. */
export const droppedItem = (testId: string, n: number) => `bo-cau:${testId}:${n}`;

export async function readDropped(supabase: SupabaseClient): Promise<Set<string>> {
  const { data, error } = await supabase
    .from("marks").select("item_id").like("item_id", "bo-cau:%").eq("done", true)
    .overrideTypes<{ item_id: string }[], { merge: false }>();
  if (error) throw new Error(`readDropped: ${error.message}`);
  return new Set(data.map((row) => row.item_id));
}

/** Chấm lại một lượt làm từ đáp án hiện tại. null nếu đề đã gỡ khỏi web. */
export function scoreAttempt(row: AttemptRow, dropped: Set<string>): Attempt | null {
  const test = findQuiz(row.test_id);
  if (!test || (row.part !== null && !test.parts[row.part - 1])) return null;
  const marks = markParts(pickParts(test, row.part), answerKey(test.id), row.answers)
    .filter((mark) => !dropped.has(droppedItem(test.id, mark.n)));
  const correct = countCorrect(marks);
  const whole = row.part === null && test.use !== "short";
  return {
    ...row, test, marks, correct,
    band: whole && test.section !== "delf" ? estimateBand(test.section, correct, marks.length) : null,
    points: whole && test.section === "delf" ? delfPoints(correct, marks.length) : null,
  };
}

export async function readAttempts(supabase: SupabaseClient, section?: Quiz["section"], limit = 200): Promise<Attempt[]> {
  const [{ data, error }, dropped] = await Promise.all([
    supabase.from("quiz_attempts").select(ATTEMPT).order("id", { ascending: false }).limit(limit)
      .overrideTypes<AttemptRow[], { merge: false }>(),
    readDropped(supabase),
  ]);
  if (error) throw new Error(`readAttempts: ${error.message}`);
  return data.flatMap((row) => scoreAttempt(row, dropped) ?? []).filter((a) => !section || a.test.section === section);
}
