"use client";

import { useActionState } from "react";
import { SKILLS } from "@/lib/skills";
import { logStudy } from "./actions";

export function StudyForm({ today }: { today: string }) {
  const [state, action, pending] = useActionState(logStudy, {});
  return (
    <form action={action} className="form">
      <label>
        Đã học gì
        <select name="skill" required>
          {Object.entries(SKILLS).map(([value, label]) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
      </label>
      <div className="pair">
        <label>
          Số phút
          <input name="minutes" type="number" min={1} max={720} step={1} defaultValue={30} required />
        </label>
        <label>
          Ngày
          <input name="studied_on" type="date" max={today} defaultValue={today} required />
        </label>
      </div>
      <label>
        Ghi chú (không bắt buộc)
        <input name="note" maxLength={500} />
      </label>
      <button className="button" disabled={pending}>{pending ? "Đang ghi…" : "Ghi giờ học"}</button>
      <p role="status" className={state.error ? "error" : "muted"}>{state.error ?? state.saved}</p>
    </form>
  );
}
