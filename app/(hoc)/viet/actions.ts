"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { todayInVietnam } from "@/lib/dates";
import { MAX_REPLY } from "@/lib/writing/chat";
import { gradeAttempt, gradeFromChat, type GradeResult } from "@/lib/writing/grade";
import {
  CUSTOM_PROMPT, findPrompt, MAX_ESSAY, MAX_PROMPT, MIN_TO_GRADE, type Figure, type Task,
} from "@/lib/writing/prompts";
import { countWords } from "@/lib/writing/text";
import type { FormState } from "../actions";

export type Submission = {
  promptId: string;
  task: Task; // chỉ dùng cho đề tự nhập
  prompt: string; // chỉ dùng cho đề tự nhập
  essay: string;
  minutes: number;
  parentId: number | null;
};
type Source = { prompt_id: string; task: number; title: string; prompt: string; figure: Figure | null };

export async function submitEssay(input: Submission): Promise<{ id?: number; error?: string }> {
  const { supabase } = await requireSession();
  const essay = String(input.essay).trim();
  const words = countWords(essay);
  const minutes = Math.min(720, Math.max(0, Math.round(Number(input.minutes) || 0)));
  if (words < MIN_TO_GRADE)
    return { error: `Bài mới có ${words} từ. Viết ít nhất ${MIN_TO_GRADE} từ rồi nộp.` };
  if (essay.length > MAX_ESSAY) return { error: "Bài quá dài, tối đa 12.000 ký tự." };

  let source: Source;
  if (input.parentId !== null) {
    const { data } = await supabase
      .from("writing_attempts")
      .select("prompt_id, task, title, prompt, figure")
      .eq("id", Number(input.parentId))
      .maybeSingle<Source>();
    if (!data) return { error: "Không tìm thấy bài gốc để viết lại." };
    source = data;
  } else if (input.promptId === CUSTOM_PROMPT) {
    const prompt = String(input.prompt).trim();
    if (!prompt) return { error: "Dán đề vào ô Đề bài trước khi nộp." };
    if (prompt.length > MAX_PROMPT) return { error: "Đề quá dài, tối đa 4.000 ký tự." };
    const title = prompt.split("\n")[0];
    source = {
      prompt_id: CUSTOM_PROMPT, task: input.task === 1 ? 1 : 2, prompt, figure: null,
      title: title.length > 80 ? `${title.slice(0, 80)}…` : title,
    };
  } else {
    const found = findPrompt(String(input.promptId));
    if (!found) return { error: "Không tìm thấy đề này." };
    source = {
      prompt_id: found.id, task: found.task, title: found.title, prompt: found.text, figure: found.figure ?? null,
    };
  }

  const { data, error } = await supabase
    .from("writing_attempts")
    .insert({ ...source, essay, words, minutes, parent_id: input.parentId })
    .select("id")
    .single<{ id: number }>();
  if (error) {
    console.error("submitEssay", error.message);
    return { error: "Chưa nộp được. Bài nháp vẫn còn trong máy, thử lại." };
  }
  if (minutes > 0) {
    const log = await supabase.from("study_log").insert({
      skill: "writing", minutes, studied_on: todayInVietnam(), note: source.title,
    });
    if (log.error) console.error("submitEssay study_log", log.error.message);
  }
  return { id: data.id };
}

export async function grade(id: number): Promise<GradeResult> {
  const { supabase } = await requireSession();
  const result = await gradeAttempt(supabase, Number(id));
  if (result.status === "graded") revalidatePath("/", "layout");
  return result;
}

export async function saveChatGrade(id: number, reply: string): Promise<GradeResult> {
  const { supabase } = await requireSession();
  if (!Number.isSafeInteger(id) || typeof reply !== "string" || !reply.trim())
    return { status: "failed", error: "Dán câu trả lời vào ô trước đã." };
  if (reply.length > MAX_REPLY) return { status: "failed", error: "Đoạn dán quá dài. Chỉ dán câu trả lời cuối cùng." };
  const result = await gradeFromChat(supabase, id, reply);
  if (result.status === "graded") revalidatePath("/", "layout");
  return result;
}

export async function saveTeacherBand(_previous: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireSession();
  const id = Number(form.get("id"));
  const value = String(form.get("teacher_band") ?? "");
  const band = value === "" ? null : Number(value);
  if (band !== null && !(band >= 0 && band <= 9 && Number.isInteger(band * 2)))
    return { error: "Band phải từ 0 đến 9, cách nhau 0,5." };
  const { error } = await supabase.from("writing_attempts").update({ teacher_band: band }).eq("id", id);
  if (error) {
    console.error("saveTeacherBand", error.message);
    return { error: "Chưa lưu được, thử lại." };
  }
  revalidatePath("/viet", "layout");
  return { saved: band === null ? "Đã bỏ điểm giáo viên." : "Đã lưu điểm giáo viên." };
}

export async function deleteAttempt(form: FormData) {
  const { supabase } = await requireSession();
  const { error } = await supabase.from("writing_attempts").delete().eq("id", Number(form.get("id")));
  if (error) throw new Error(`deleteAttempt: ${error.message}`);
  revalidatePath("/", "layout");
  redirect("/viet");
}
