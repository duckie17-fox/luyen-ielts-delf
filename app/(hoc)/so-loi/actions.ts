"use server";

import { requireSession } from "@/lib/auth";
import { todayInVietnam } from "@/lib/dates";
import { nextReview } from "@/lib/review";

/** box là bậc TRƯỚC lượt ôn này, nên đổi ý "câu của anh cũng đúng" chỉ ghi đè, không cộng hai lần. */
export async function rateError(id: number, box: number, correct: boolean): Promise<{ error?: string }> {
  const { supabase } = await requireSession();
  if (!Number.isSafeInteger(id) || !Number.isInteger(box) || box < 0 || box > 5) return { error: "Thẻ không đúng." };
  const { error } = await supabase
    .from("errors")
    .update({ ...nextReview(box, correct === true, todayInVietnam()), reviewed_at: new Date().toISOString() })
    .eq("id", id);
  if (!error) return {};
  console.error("rateError", error.message);
  return { error: "Chưa lưu được lượt ôn này." };
}
