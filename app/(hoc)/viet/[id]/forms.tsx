"use client";

import { useActionState } from "react";
import { deleteAttempt, saveTeacherBand } from "../actions";

const BANDS = Array.from({ length: 13 }, (_, i) => 3 + i * 0.5);

export function TeacherBandForm({ id, band }: { id: number; band: number | null }) {
  const [state, action, pending] = useActionState(saveTeacherBand, {});
  return (
    <form action={action} className="form">
      <input type="hidden" name="id" value={id} />
      <label>
        Band của giáo viên, để biết AI chấm lệch bao nhiêu
        <select name="teacher_band" key={band} defaultValue={band ?? ""}>
          <option value="">Chưa có</option>
          {BANDS.map((b) => <option key={b} value={b}>{b.toFixed(1).replace(".", ",")}</option>)}
        </select>
      </label>
      <button className="button quiet" disabled={pending}>Lưu điểm</button>
      <p role="status" className={state.error ? "error" : "muted"}>{state.error ?? state.saved}</p>
    </form>
  );
}

export function DeleteButton({ id }: { id: number }) {
  return (
    <form action={deleteAttempt} onSubmit={(event) => {
      if (!window.confirm("Xóa hẳn bài này cùng các lỗi của nó trong Sổ lỗi?")) event.preventDefault();
    }}>
      <input type="hidden" name="id" value={id} />
      <button className="link-button">Xóa bài này</button>
    </form>
  );
}
