"use client";

import { useRouter } from "next/navigation";
import { useActionState } from "react";
import { ChatLinks, CopyButton } from "../../copy-button";
import { saveChatGrade } from "../actions";

/** Chấm bằng ứng dụng chat anh đang có: chép đi, dán về, web dựng lại thành thẻ lỗi. */
export function ChatGrader({ id, message }: { id: number; message: string }) {
  const router = useRouter();
  const [state, submit, pending] = useActionState(async (_previous: { error?: string; reply: string }, form: FormData) => {
    const reply = String(form.get("reply") ?? "");
    const result = await saveChatGrade(id, reply)
      .catch(() => ({ status: "failed" as const, error: "Mất kết nối. Giữ câu trả lời trong ô rồi thử lại." }));
    if (result.status === "failed") return { error: result.error, reply };
    router.refresh();
    return { reply };
  }, { reply: "" });
  return (
    <ol className="todo">
      <li>
        <p>Chép đề, bài viết và luật chấm.</p>
        <div className="toolbar"><CopyButton text={message} label="Chép bài và luật chấm" /></div>
      </li>
      <li>
        <p>Mở <ChatLinks />, tạo cuộc trò chuyện mới, dán vào rồi gửi. Chọn chế độ suy luận kỹ (Pro hoặc Thinking) nếu có.</p>
      </li>
      <li>
        <form action={submit} className="form">
          <label>
            Chép cả câu trả lời rồi dán vào đây
            <textarea name="reply" rows={5} spellCheck={false} key={state.reply} defaultValue={state.reply} readOnly={pending} required />
          </label>
          <button className="button" disabled={pending}>{pending ? "Đang đọc…" : "Hiện kết quả"}</button>
          <p role="status" className={state.error ? "error" : "muted"}>
            {state.error ?? "Band, từng lỗi và cách dùng sẽ hiện ở trang này, lỗi tự vào Sổ lỗi."}
          </p>
        </form>
      </li>
    </ol>
  );
}
