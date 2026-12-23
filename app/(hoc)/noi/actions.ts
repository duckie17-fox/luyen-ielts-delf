"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { formatBand, todayInVietnam } from "@/lib/dates";
import { CRITERIA, findSet, overallBand, type SelfBands } from "@/lib/speaking";

export async function saveSpeaking(setId: string, parts: number[], bands: SelfBands, note: string, minutes: number): Promise<{ error?: string; saved?: string }> {
  const { supabase } = await requireSession();
  const set = findSet(String(setId));
  if (!set || !Array.isArray(parts) || parts.some((part) => ![1, 2, 3].includes(part))) return { error: "Không tìm thấy bộ đề này." };
  const clean = Object.fromEntries(CRITERIA.map((key) => [key, Number(bands?.[key])])) as SelfBands;
  if (CRITERIA.some((key) => ![5, 6, 7, 8].includes(clean[key]))) return { error: "Chọn mức cho cả bốn tiêu chí." };
  const band = overallBand(clean);
  const { error } = await supabase.from("practice_results").insert({
    kind: "speaking", item_id: set.id,
    detail: { parts, bands: clean, band, note: String(note ?? "").trim().slice(0, 1000) },
  });
  if (error) {
    console.error("saveSpeaking", error.message);
    return { error: "Chưa lưu được. Kiểm tra mạng rồi thử lại." };
  }
  const whole = Math.min(120, Math.round(Number(minutes) || 0));
  if (whole >= 1) {
    const log = await supabase.from("study_log").insert({
      skill: "speaking", minutes: whole, studied_on: todayInVietnam(), note: `Nói: ${set.topic}`.slice(0, 500),
    });
    if (log.error) console.error("saveSpeaking study_log", log.error.message);
  }
  revalidatePath("/", "layout");
  return { saved: `Đã lưu, tự chấm khoảng band ${formatBand(band)}.` };
}
