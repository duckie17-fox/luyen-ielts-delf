"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { LESSONS, lessonItem } from "@/lib/lesson-list";
import { isResource } from "@/lib/resources";
import type { FormState } from "./actions";

const isItem = (id: string) => isResource(id) || LESSONS.some((lesson) => lessonItem(lesson.slug) === id);

async function save(item: string, patch: { done: boolean } | { note: string }) {
  const { supabase } = await requireSession();
  if (!isItem(item)) return "Không tìm thấy mục này.";
  const { error } = await supabase
    .from("marks")
    .upsert({ item_id: item, ...patch, updated_at: new Date().toISOString() }, { onConflict: "user_id,item_id" });
  if (error) {
    console.error("marks", error.message);
    return "Chưa lưu được, thử lại.";
  }
  revalidatePath("/", "layout");
  return null;
}

export async function setDone(_previous: FormState, form: FormData): Promise<FormState> {
  const error = await save(String(form.get("item")), { done: form.get("done") === "1" });
  return error ? { error } : {};
}

export async function saveNote(_previous: FormState, form: FormData): Promise<FormState> {
  const note = String(form.get("note") ?? "").trim();
  if (note.length > 500) return { error: "Ghi chú tối đa 500 ký tự." };
  const error = await save(String(form.get("item")), { note });
  return error ? { error } : { saved: "Đã lưu ghi chú." };
}
