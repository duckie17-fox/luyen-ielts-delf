"use client";

import { useActionState } from "react";
import { NOT_REVIEWED } from "@/lib/review";
import { CATEGORIES } from "@/lib/writing/feedback";
import type { FormState } from "../../actions";
import { addByHand, addFromReply } from "../actions";

type Props = { lang: "en" | "fr" };
type State = FormState & { kept?: Record<string, string> };

/** Lưu xong thì xóa ô để thêm tiếp; báo lỗi thì giữ nguyên chữ đã gõ. */
const keep = (action: typeof addByHand) => async (_previous: State, form: FormData): Promise<State> => {
  const result = await action({}, form).catch(() => ({ error: "Mất kết nối, chưa lưu được." }));
  return result.error ? { ...result, kept: Object.fromEntries([...form].map(([name, value]) => [name, String(value)])) } : result;
};
const fromReply = keep(addFromReply);
const byHand = keep(addByHand);

function Status({ state, hint }: { state: State; hint: string }) {
  return <p role="status" className={state.error ? "error" : "muted"}>{state.error ?? state.saved ?? hint}</p>;
}

export function ReplyForm({ lang }: Props) {
  const [state, action, pending] = useActionState(fromReply, {});
  return (
    <form action={action} className="form">
      <input type="hidden" name="lang" value={lang} />
      <label>
        Cả câu trả lời, gồm khối mã ở cuối
        <textarea name="reply" rows={9} required spellCheck={false} defaultValue={state.kept?.reply} />
      </label>
      <button className="button" disabled={pending}>{pending ? "Đang đọc…" : "Thêm các lỗi"}</button>
      <Status state={state} hint={lang === "fr" ? "Lời nhờ sửa có ở trang Viết và Nói tiếng Pháp." : "Lời nhờ sửa có ở từng bản ghi trong trang Nói. Bài viết IELTS thì dán ở chính trang bài viết."} />
    </form>
  );
}

export function HandForm({ lang }: Props) {
  const [state, action, pending] = useActionState(byHand, {});
  const kept = state.kept ?? {};
  return (
    <form action={action} className="form">
      <input type="hidden" name="lang" value={lang} />
      <label>Câu có lỗi<textarea name="sentence" rows={2} maxLength={600} required lang={lang} spellCheck={false} defaultValue={kept.sentence} /></label>
      <label>Phần sai, chép đúng như trong câu<input name="quote" maxLength={300} required lang={lang} autoComplete="off" spellCheck={false} defaultValue={kept.quote} /></label>
      <label>Sửa thành, để trống nếu phải bỏ đi<input name="fix" maxLength={300} lang={lang} autoComplete="off" spellCheck={false} defaultValue={kept.fix} /></label>
      <label>
        Loại lỗi
        <select name="category" defaultValue={kept.category ?? "word_choice"} key={kept.category}>
          {Object.entries(CATEGORIES).filter(([value]) => !NOT_REVIEWED.includes(value)).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
        </select>
      </label>
      <label>Vì sao sai (không bắt buộc)<textarea name="why" rows={2} maxLength={1500} defaultValue={kept.why} /></label>
      <button className="button" disabled={pending}>{pending ? "Đang lưu…" : "Thêm lỗi"}</button>
      <Status state={state} hint="Lỗi mới được ôn từ ngày mai." />
    </form>
  );
}
