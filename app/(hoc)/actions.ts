"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { daysBetween, isIsoDate, todayInVietnam } from "@/lib/dates";
import { isSkill } from "@/lib/skills";

export type FormState = { error?: string; saved?: string };

const SAVE_FAILED = "Chưa lưu được. Kiểm tra mạng rồi thử lại.";

export async function signOut() {
  const { supabase } = await requireSession();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/dang-nhap");
}

export async function logStudy(_previous: FormState, form: FormData): Promise<FormState> {
  const { supabase } = await requireSession();
  const skill = String(form.get("skill") ?? "");
  const minutes = Number(form.get("minutes"));
  const studiedOn = String(form.get("studied_on") ?? "");
  const note = String(form.get("note") ?? "").trim();

  if (!isSkill(skill)) return { error: "Chọn kỹ năng đã học." };
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 720)
    return { error: "Số phút phải từ 1 đến 720." };
  if (!isIsoDate(studiedOn) || daysBetween(studiedOn, todayInVietnam()) < 0)
    return { error: "Ngày học không được sau hôm nay." };
  if (note.length > 500) return { error: "Ghi chú tối đa 500 ký tự." };

  const { error } = await supabase
    .from("study_log")
    .insert({ skill, minutes, studied_on: studiedOn, note });
  if (error) {
    console.error("logStudy", error.message);
    return { error: SAVE_FAILED };
  }
  revalidatePath("/", "layout");
  return { saved: `Đã ghi ${minutes} phút.` };
}

export async function deleteStudy(form: FormData) {
  const { supabase } = await requireSession();
  const id = Number(form.get("id"));
  if (!Number.isSafeInteger(id)) return;
  const { error } = await supabase.from("study_log").delete().eq("id", id);
  if (error) throw new Error(`deleteStudy: ${error.message}`);
  revalidatePath("/", "layout");
}

export async function saveSettings(_previous: FormState, form: FormData): Promise<FormState> {
  const { supabase, userId } = await requireSession();
  const examDate = String(form.get("exam_date") ?? "");
  const registrationDue = String(form.get("registration_due") ?? "");
  const hours = Number(form.get("hours_per_week"));

  if (examDate && !isIsoDate(examDate)) return { error: "Ngày thi chưa đúng." };
  if (registrationDue && !isIsoDate(registrationDue)) return { error: "Hạn đăng ký chưa đúng." };
  if (!(hours >= 0.5 && hours <= 60)) return { error: "Số giờ mỗi tuần phải từ 0,5 đến 60." };

  const { error } = await supabase.from("settings").upsert({
    user_id: userId,
    exam_date: examDate || null,
    registration_due: registrationDue || null,
    hours_per_week: hours,
    updated_at: new Date().toISOString(),
  });
  if (error) {
    console.error("saveSettings", error.message);
    return { error: SAVE_FAILED };
  }
  revalidatePath("/", "layout");
  return { saved: "Đã lưu cài đặt." };
}
