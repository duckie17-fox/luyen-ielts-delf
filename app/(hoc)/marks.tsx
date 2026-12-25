"use client";

import { useActionState } from "react";
import { saveNote, setDone } from "./marks-actions";

export function DoneButton({ item, title, done, label = "Đánh dấu đã học" }: { item: string; title: string; done: boolean; label?: string }) {
  const [state, action, pending] = useActionState(setDone, {});
  return (
    <form action={action}>
      <input type="hidden" name="item" value={item} />
      <input type="hidden" name="done" value={done ? "0" : "1"} />
      <button className={done ? "done-button on" : "done-button"} disabled={pending} aria-pressed={done} aria-label={`Đã học: ${title}`}>
        {done ? "✓ Đã học" : label}
      </button>
      {state.error && <p role="alert" className="error">{state.error}</p>}
    </form>
  );
}

export function NoteForm({ item, title, note }: { item: string; title: string; note: string }) {
  const [state, action, pending] = useActionState(saveNote, {});
  return (
    <details>
      <summary className="muted">{note ? `Ghi chú: ${note}` : "Ghi chú"}</summary>
      <form action={action} className="form note-form">
        <input type="hidden" name="item" value={item} />
        <textarea name="note" rows={2} maxLength={500} key={note} defaultValue={note} aria-label={`Ghi chú cho ${title}`} />
        <button className="button quiet" disabled={pending}>Lưu ghi chú</button>
        <p role="status" className={state.error ? "error" : "muted"}>{state.error ?? state.saved}</p>
      </form>
    </details>
  );
}
