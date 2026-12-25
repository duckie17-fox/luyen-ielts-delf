"use client";

import { useActionState } from "react";
import { setDone } from "../marks-actions";

/** Bỏ một câu lỗi khỏi điểm, có thể tính lại bất cứ lúc nào. */
export function DropButton({ item, dropped }: { item: string; dropped: boolean }) {
  const [state, action, pending] = useActionState(setDone, {});
  return (
    <form action={action}>
      <input type="hidden" name="item" value={item} />
      <input type="hidden" name="done" value={dropped ? "0" : "1"} />
      <button className="link-button" disabled={pending}>{dropped ? "Tính lại câu này" : "Đề hoặc đáp án bị lỗi? Bỏ câu này khỏi điểm"}</button>
      {state.error && <p role="alert" className="error">{state.error}</p>}
    </form>
  );
}
