"use server";

import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/auth";
import { addDays, todayInVietnam } from "@/lib/dates";
import { nextReview, STOPPED } from "@/lib/review";
import { MAX_REPLY, readErrors, ReplyError, type NewError } from "@/lib/writing/chat";
import { CATEGORIES } from "@/lib/writing/feedback";
import { locate } from "@/lib/writing/text";
import type { FormState } from "../actions";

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

export async function stopReviewing(id: number): Promise<{ error?: string }> {
  const { supabase } = await requireSession();
  if (!Number.isSafeInteger(id)) return { error: "Thẻ không đúng." };
  const { error } = await supabase.from("errors").update({ due_on: STOPPED, reviewed_at: new Date().toISOString() }).eq("id", id);
  if (!error) return {};
  console.error("stopReviewing", error.message);
  return { error: "Chưa bỏ được lỗi này, thử lại." };
}

const MAX_NEW = 30;

/** Thêm lỗi từ câu trả lời của ứng dụng chat hoặc gõ tay. Lỗi đã có thì bỏ qua. */
async function insertErrors(lang: string, items: NewError[]): Promise<{ error?: string; added?: number; skipped?: number }> {
  const { supabase } = await requireSession();
  if (lang !== "en" && lang !== "fr") return { error: "Chọn tiếng Anh hoặc tiếng Pháp." };
  const seen = new Set<string>();
  const valid = items.flatMap((item) => {
    const sentence = (item.sentence.trim() || item.quote.trim()).slice(0, 600);
    const place = locate(sentence, item.quote);
    const fix = item.fix.trim().slice(0, 300);
    const key = `${place?.quote}\n${fix}\n${sentence}`;
    if (!place || place.quote === fix || seen.has(key)) return [];
    seen.add(key);
    return [{ key, row: {
      lang, sentence, quote: place.quote, fix, severity: "minor",
      category: Object.hasOwn(CATEGORIES, item.category) ? item.category : "other",
      detail: {
        why: item.why.trim().slice(0, 1500), usage: item.usage?.trim().slice(0, 1500) || undefined,
        examples: item.examples?.slice(0, 4).map((example) => example.slice(0, 400)),
      },
      due_on: addDays(todayInVietnam(), 1),
    } }];
  }).slice(0, MAX_NEW);
  if (valid.length === 0) return { added: 0, skipped: items.length };

  const old = await supabase.from("errors").select("quote, fix, sentence").eq("lang", lang).in("quote", valid.map(({ row }) => row.quote))
    .overrideTypes<{ quote: string; fix: string; sentence: string }[], { merge: false }>();
  const known = new Set(old.data?.map((row) => `${row.quote}\n${row.fix}\n${row.sentence}`));
  const rows = valid.filter(({ key }) => !known.has(key)).map(({ row }, position) => ({ ...row, position }));
  const { error } = old.error ? old : rows.length > 0 ? await supabase.from("errors").insert(rows) : { error: null };
  if (error) {
    console.error("insertErrors", error.message);
    return { error: "Chưa lưu được. Kiểm tra mạng rồi thử lại." };
  }
  revalidatePath("/", "layout");
  return { added: rows.length, skipped: items.length - rows.length };
}

export async function addFromReply(_previous: FormState, form: FormData): Promise<FormState> {
  const reply = String(form.get("reply") ?? "");
  if (!reply.trim()) return { error: "Dán câu trả lời vào ô trước đã." };
  if (reply.length > MAX_REPLY) return { error: "Đoạn dán quá dài. Chỉ dán câu trả lời cuối cùng." };
  let items: NewError[];
  try {
    items = readErrors(reply);
  } catch (cause) {
    if (cause instanceof ReplyError) return { error: cause.message };
    throw cause;
  }
  if (items.length === 0) return { saved: "Câu trả lời này không có lỗi nào để thêm." };
  const { error, added, skipped } = await insertErrors(String(form.get("lang")), items);
  if (error) return { error };
  if (!added) return { error: "Không thêm được lỗi nào: các lỗi này đã có trong Sổ lỗi, hoặc phần sai không nằm trong câu." };
  return { saved: `Đã thêm ${added} lỗi, ôn từ ngày mai.${skipped ? ` Bỏ qua ${skipped} lỗi trùng hoặc không khớp câu.` : ""}` };
}

export async function addByHand(_previous: FormState, form: FormData): Promise<FormState> {
  const [sentence, quote, fix, category, why] = ["sentence", "quote", "fix", "category", "why"].map((name) => String(form.get(name) ?? "").trim());
  if (!sentence || !quote) return { error: "Nhập câu có lỗi và phần sai trong câu." };
  if (!locate(sentence, quote)) return { error: "Phần sai phải chép đúng như trong câu ở trên." };
  if (locate(sentence, quote)!.quote === fix) return { error: "Phần sửa đang giống hệt phần sai." };
  const { error, added } = await insertErrors(String(form.get("lang")), [{ sentence, quote, fix, category, why }]);
  if (error) return { error };
  return added ? { saved: `Đã thêm “${quote}”, ôn từ ngày mai.` } : { error: "Lỗi này đã có trong Sổ lỗi." };
}
