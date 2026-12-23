"use client";

import { useActionState, useState } from "react";
import { EXAMS, IELTS_KEYS, IELTS_SKILLS } from "@/lib/progress";
import { saveScore } from "../score-actions";

export function ScoreForm({ today }: { today: string }) {
  const [state, action, pending] = useActionState(saveScore, {});
  const [exam, setExam] = useState("ielts");
  return (
    <form action={action} className="form">
      <div className="pair">
        <label>
          Kỳ thi
          <select name="exam" value={exam} onChange={(event) => setExam(event.target.value)}>
            {Object.entries(EXAMS).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
          </select>
        </label>
        <label>
          Loại điểm
          <select name="kind" defaultValue="mock">
            <option value="mock">Đề thử bên ngoài</option>
            <option value="official">Thi thật</option>
          </select>
        </label>
      </div>
      <div className="four">
        {IELTS_KEYS.map((skill) => (
          <label key={skill}>
            {IELTS_SKILLS[skill]}
            <input name={skill} type="number" min={0} max={exam === "ielts" ? 9 : 25} step={0.5} />
          </label>
        ))}
      </div>
      <label>
        Ngày làm
        <input name="taken_on" type="date" max={today} defaultValue={today} required />
      </label>
      <label>
        Ghi chú (không bắt buộc)
        <input name="note" maxLength={500} placeholder="Tên đề, chỗ làm" />
      </label>
      <button className="button" disabled={pending}>{pending ? "Đang lưu…" : "Lưu điểm"}</button>
      <p role="status" className={state.error ? "error" : "muted"}>
        {state.error ?? state.saved ?? `Thang ${exam === "ielts" ? "0 đến 9" : "0 đến 25 mỗi phần"}. Bỏ trống kỹ năng chưa làm.`}
      </p>
    </form>
  );
}
