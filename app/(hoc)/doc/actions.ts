"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { todayInVietnam } from "@/lib/dates";
import { cleanAnswers } from "@/lib/quiz/grade";
import { attemptTitle, findTest, pickParts, readPart } from "@/lib/quiz/tests";
import { partNumbers, type Answers } from "@/lib/quiz/types";

export type QuizSubmission = { testId: string; part: number | null; answers: Answers; minutes: number };

export async function submitQuiz(input: QuizSubmission): Promise<{ id?: number; error?: string }> {
  const { supabase } = await requireSession();
  const test = findTest(String(input.testId));
  const part = test && readPart(test, input.part);
  if (!test || part === undefined) return { error: "Không tìm thấy đề này." };
  const answers = cleanAnswers(pickParts(test, part).flatMap(partNumbers), input.answers);
  if (Object.keys(answers).length === 0) return { error: "Chưa trả lời câu nào." };
  const minutes = Math.min(720, Math.max(0, Math.round(Number(input.minutes) || 0)));

  const { data, error } = await supabase
    .from("quiz_attempts")
    .insert({ test_id: test.id, part, answers, minutes })
    .select("id")
    .single<{ id: number }>();
  if (error) {
    console.error("submitQuiz", error.message);
    return { error: "Chưa nộp được. Bài làm vẫn còn trong máy, thử lại." };
  }
  if (minutes > 0) {
    const log = await supabase.from("study_log").insert({
      skill: "reading", minutes, studied_on: todayInVietnam(), note: attemptTitle(test, part).slice(0, 200),
    });
    if (log.error) console.error("submitQuiz study_log", log.error.message);
  }
  revalidatePath("/", "layout");
  return { id: data.id };
}

export async function deleteQuiz(form: FormData) {
  const { supabase } = await requireSession();
  const { error } = await supabase.from("quiz_attempts").delete().eq("id", Number(form.get("id")));
  if (error) throw new Error(`deleteQuiz: ${error.message}`);
  revalidatePath("/doc", "layout");
  redirect("/doc");
}
