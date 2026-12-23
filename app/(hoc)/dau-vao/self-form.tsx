"use client";

import { useActionState } from "react";
import { saveScore } from "../score-actions";

/** Tự chấm Viết hoặc Nói: chọn mô tả giống mình nhất. */
export function SelfForm({ skill, levels }: { skill: "writing" | "speaking"; levels: { band: number; text: string }[] }) {
  const [state, action, pending] = useActionState(saveScore, {});
  return (
    <form action={action} className="form">
      <input type="hidden" name="exam" value="ielts" />
      <input type="hidden" name="kind" value="self" />
      <input type="hidden" name="note" value="Test đầu vào" />
      <fieldset className="choices">
        <legend>Câu nào giống anh nhất?</legend>
        {levels.map(({ band, text }) => (
          <label key={band} className="choice">
            <input type="radio" name={skill} value={band} required />
            <span>{text} <span className="muted">Khoảng band {String(band).replace(".", ",")}</span></span>
          </label>
        ))}
      </fieldset>
      <button className="button" disabled={pending}>{pending ? "Đang lưu…" : "Lưu điểm tự chấm"}</button>
      <p role="status" className={state.error ? "error" : "muted"}>{state.error ?? state.saved}</p>
    </form>
  );
}
