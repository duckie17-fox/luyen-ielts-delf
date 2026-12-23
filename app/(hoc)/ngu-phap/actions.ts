"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { addDays, todayInVietnam } from "@/lib/dates";
import { isRight } from "@/lib/grammar/check";
import { placementItems, readTopic } from "@/lib/grammar/content";
import { findPlacement, findTopic, langOf } from "@/lib/grammar/topics";

/** accepted: người học bấm "Câu của anh cũng đúng". */
export type Given = { text: string; accepted: boolean };

const FAILED = "Chưa lưu được kết quả, thử lại.";

function clean(input: unknown, length: number): Given[] | null {
  if (!Array.isArray(input) || input.length !== length) return null;
  return input.map((item) => ({ text: String(item?.text ?? "").slice(0, 300), accepted: item?.accepted === true }));
}

async function record(kind: "grammar" | "placement", itemId: string, correct: number, total: number, detail: object,
  minutes: number, note: string) {
  const { supabase } = await requireSession();
  const { error } = await supabase.from("practice_results").insert({ kind, item_id: itemId, correct, total, detail });
  if (error) {
    console.error("record", error.message);
    return FAILED;
  }
  const whole = Math.min(120, Math.round(Number(minutes) || 0));
  if (whole >= 1) {
    const log = await supabase.from("study_log").insert({
      skill: itemId.startsWith("fr") ? "french" : "writing", minutes: whole, studied_on: todayInVietnam(), note,
    });
    if (log.error) console.error("record study_log", log.error.message);
  }
  revalidatePath("/", "layout");
  return null;
}

export async function saveDrill(topicId: string, input: Given[], minutes: number): Promise<{ error?: string }> {
  const { supabase } = await requireSession();
  const topic = findTopic(String(topicId));
  if (!topic) return { error: "Không tìm thấy chủ điểm này." };
  const { exercises } = readTopic(topic.id);
  const given = clean(input, exercises.length);
  if (!given) return { error: FAILED };

  const wrong = exercises.flatMap((exercise, i) =>
    given[i].accepted || isRight(exercise, given[i].text) ? [] : [{ exercise, text: given[i].text, source: `${topic.id}:${i + 1}` }]);
  if (wrong.length > 0) {
    // Câu đã có trong Sổ lỗi thì đưa về đầu lịch ôn, không thêm thẻ mới.
    const due = { box: 0, due_on: addDays(todayInVietnam(), 1) };
    const known = await supabase.from("errors").update(due).in("source", wrong.map((w) => w.source)).select("source")
      .overrideTypes<{ source: string }[], { merge: false }>();
    const fresh = wrong.filter((w) => !known.data?.some((row) => row.source === w.source));
    const { error } = known.error ? known : await supabase.from("errors").insert(fresh.map(({ exercise, text, source }, position) => ({
      source, position, lang: langOf(topic.id), category: topic.id, severity: "minor", quote: text, fix: exercise.answer[0],
      sentence: exercise.prompt, detail: { why: exercise.why }, ...due,
    })));
    if (error) {
      console.error("saveDrill", error.message);
      return { error: FAILED };
    }
  }
  const failed = await record("grammar", topic.id, exercises.length - wrong.length, exercises.length, {}, minutes, `Ngữ pháp: ${topic.title}`);
  return failed ? { error: failed } : {};
}

export async function savePlacement(id: string, input: Given[], minutes: number): Promise<{ error?: string }> {
  const placement = findPlacement(String(id));
  if (!placement) return { error: "Không tìm thấy bài kiểm tra này." };
  const items = placementItems(placement.id);
  const given = clean(input, items.length);
  if (!given) return { error: FAILED };
  const wrong = items.filter((item, i) => !isRight(item, given[i].text)).map((item) => item.topic);
  const error = await record("placement", placement.id, items.length - wrong.length, items.length,
    { wrong: [...new Set(wrong)] }, minutes, `Kiểm tra ngữ pháp: ${placement.title}`);
  return error ? { error } : {};
}
