"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { daysBetween, isIsoDate, todayInVietnam } from "@/lib/dates";
import { EXAMS, IELTS_KEYS } from "@/lib/progress";
import type { FormState } from "./actions";

/** Lưu điểm từ đề bên ngoài, kỳ thi thật, hoặc điểm tự chấm trong test đầu vào. */
export async function saveScore(_previous: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireSession();
  const exam = String(form.get("exam"));
  const kind = String(form.get("kind"));
  const takenOn = String(form.get("taken_on") || todayInVietnam());
  const note = String(form.get("note") ?? "").trim();
  if (!Object.hasOwn(EXAMS, exam) || !["self", "mock", "official"].includes(kind)) return { error: "Chọn kỳ thi và loại điểm." };
  if (!isIsoDate(takenOn) || daysBetween(takenOn, todayInVietnam()) < 0) return { error: "Ngày làm bài không được sau hôm nay." };
  if (note.length > 500) return { error: "Ghi chú tối đa 500 ký tự." };

  const max = exam === "ielts" ? 9 : 25;
  const scores = Object.fromEntries(IELTS_KEYS.map((skill) => {
    const text = String(form.get(skill) ?? "").trim().replace(",", ".");
    return [skill, text === "" ? null : Number(text)];
  }));
  const given = Object.values(scores).filter((score) => score !== null);
  if (given.length === 0) return { error: "Nhập điểm ít nhất một kỹ năng." };
  if (given.some((score) => !(score >= 0 && score <= max && Number.isInteger(score * 2))))
    return { error: `Điểm phải từ 0 đến ${max}, theo bước 0,5.` };

  const { error } = await supabase.from("external_scores").insert({ exam, kind, taken_on: takenOn, note, ...scores });
  if (error) {
    console.error("saveScore", error.message);
    return { error: "Chưa lưu được. Kiểm tra mạng rồi thử lại." };
  }
  revalidatePath("/", "layout");
  return { saved: "Đã lưu điểm." };
}

export async function deleteScore(form: FormData) {
  const { supabase } = await requireSession();
  const id = Number(form.get("id"));
  if (!Number.isSafeInteger(id)) return;
  const { error } = await supabase.from("external_scores").delete().eq("id", id);
  if (error) throw new Error(`deleteScore: ${error.message}`);
  revalidatePath("/", "layout");
}
