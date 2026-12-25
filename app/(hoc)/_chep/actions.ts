"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { todayInVietnam } from "@/lib/dates";
import { sentencesOf, setItem, setsOf } from "@/lib/dictation";
import { audioOf, scriptOf } from "@/lib/quiz/keys";
import { findQuiz } from "@/lib/quiz/tests";

export async function finishDictation(testId: string, part: number, set: number, minutes: number): Promise<{ error?: string }> {
  const { supabase } = await requireSession();
  const test = findQuiz(String(testId));
  if (!test?.audio || !test.parts[part - 1]) return { error: "Không tìm thấy bài này." };
  const sets = setsOf(sentencesOf(scriptOf(test.id).parts[part - 1].lines, audioOf(test.id).parts[part - 1].pieces));
  if (!sets[set - 1]) return { error: "Không tìm thấy lượt này." };
  const { error } = await supabase.from("marks")
    .upsert({ item_id: setItem(test.id, part, set), done: true, updated_at: new Date().toISOString() }, { onConflict: "user_id,item_id" });
  if (error) {
    console.error("finishDictation", error.message);
    return { error: "Chưa lưu được lượt này. Kiểm tra mạng rồi thử lại." };
  }
  const whole = Math.min(60, Math.round(Number(minutes) || 0));
  if (whole >= 1) {
    const log = await supabase.from("study_log").insert({
      skill: test.lang === "fr" ? "french" : "listening", minutes: whole, studied_on: todayInVietnam(),
      note: `Nghe chép: ${test.parts[part - 1].title}`,
    });
    if (log.error) console.error("finishDictation study_log", log.error.message);
  }
  revalidatePath("/", "layout");
  return {};
}
