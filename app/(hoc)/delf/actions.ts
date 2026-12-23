"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { formatBand, todayInVietnam } from "@/lib/dates";
import { checklistOf, isReady, pointsOf, SELF_PARTS, selfItem, type SelfPart } from "@/lib/delf";

/** Lưu bài viết hoặc nói DELF đã tự chấm bằng bảng kiểm. ticked theo đúng thứ tự bảng kiểm của từng bài. */
export async function saveDelf(level: string, part: string, ticked: boolean[][], texts: string[], minutes: number): Promise<{ error?: string; saved?: string }> {
  const { supabase } = await requireSession();
  if (!isReady(level) || !Object.hasOwn(SELF_PARTS, part)) return { error: "Không tìm thấy đề này." };
  const lists = checklistOf(level, part as SelfPart);
  if (!Array.isArray(ticked) || ticked.length !== lists.length || ticked.some((list, i) => !Array.isArray(list) || list.length !== lists[i].length))
    return { error: "Bảng kiểm chưa đúng, tải lại trang rồi thử lại." };
  const flat = ticked.flat().map((value) => value === true);
  const correct = flat.filter(Boolean).length;
  const { error } = await supabase.from("practice_results").insert({
    kind: "delf", item_id: selfItem(level, part as SelfPart), correct, total: flat.length,
    detail: { ticked, texts: (Array.isArray(texts) ? texts : []).slice(0, 5).map((text) => String(text).slice(0, 3000)) },
  });
  if (error) {
    console.error("saveDelf", error.message);
    return { error: "Chưa lưu được. Kiểm tra mạng rồi thử lại." };
  }
  const whole = Math.min(120, Math.round(Number(minutes) || 0));
  if (whole >= 1) {
    const log = await supabase.from("study_log").insert({
      skill: "french", minutes: whole, studied_on: todayInVietnam(), note: `DELF ${level}, ${SELF_PARTS[part as SelfPart]}`,
    });
    if (log.error) console.error("saveDelf study_log", log.error.message);
  }
  revalidatePath("/", "layout");
  return { saved: `Đã lưu, tự chấm khoảng ${formatBand(pointsOf(correct, flat.length))}/25.` };
}
