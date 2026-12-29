"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { todayInVietnam } from "@/lib/dates";
import { nextReview } from "@/lib/review";
import type { Lang } from "@/lib/vocab/cards";
import { HANZI_NOTE } from "@/lib/skills";
import { isCard } from "@/lib/vocab/deck";

/** box là bậc TRƯỚC lượt ôn này, nên đổi ý "câu của anh cũng đúng" chỉ ghi đè, không cộng hai lần. */
export async function rateCard(id: string, box: number, correct: boolean): Promise<{ error?: string }> {
  const { supabase } = await requireSession();
  if (typeof id !== "string" || !isCard(id) || !Number.isInteger(box) || box < 0 || box > 5) return { error: "Thẻ không đúng." };
  const { error } = await supabase.from("vocab_cards").upsert(
    { card_id: id, ...nextReview(box, correct === true, todayInVietnam()), reviewed_at: new Date().toISOString() },
    { onConflict: "user_id,card_id" },
  );
  if (!error) return {};
  console.error("rateCard", error.message);
  return { error: "Chưa lưu được thẻ này." };
}

/** Ghi giờ học khi kết thúc một lượt. */
export async function logVocab(lang: Lang, minutes: number, cards: number): Promise<{ error?: string }> {
  const { supabase } = await requireSession();
  const whole = Math.min(120, Math.round(Number(minutes) || 0));
  if (whole >= 1) {
    const { error } = await supabase.from("study_log").insert({
      skill: lang === "fr" ? "french" : "vocabulary", minutes: whole, studied_on: todayInVietnam(),
      note: `${lang === "zh" ? HANZI_NOTE : "Thẻ từ vựng"}, ${Math.min(999, Math.max(0, Math.round(Number(cards) || 0)))} thẻ`,
    });
    if (error) {
      console.error("logVocab", error.message);
      return { error: "Thẻ đã lưu, nhưng chưa ghi được giờ học. Ghi tay ở trang Hôm nay." };
    }
  }
  revalidatePath("/", "layout");
  return {};
}
