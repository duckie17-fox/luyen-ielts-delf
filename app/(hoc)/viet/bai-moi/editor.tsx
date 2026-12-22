"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { MAX_ESSAY, MAX_PROMPT, MIN_WORDS, TIME_LIMIT, type Task } from "@/lib/writing/prompts";
import { countWords } from "@/lib/writing/text";
import { submitEssay } from "../actions";

type Props = {
  promptId: string; task: Task; custom: boolean; parentId: number | null; initialEssay: string; canGrade: boolean;
};
type Draft = { essay: string; usedMs: number; prompt: string; task: Task };

function readDraft(key: string, empty: Draft): Draft {
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(key) ?? "{}") };
  } catch {
    return empty;
  }
}

function clock(seconds: number) {
  const left = Math.abs(seconds);
  return `${seconds < 0 ? "quá " : ""}${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`;
}

export function Editor({ promptId, task, custom, parentId, initialEssay, canGrade }: Props) {
  const router = useRouter();
  const key = `nhap:${parentId ? `vl-${parentId}` : promptId}`;
  const [draft, setDraft] = useState(() => readDraft(key, { essay: initialEssay, usedMs: 0, prompt: "", task }));
  const [running, setRunning] = useState(false);
  const [saved, setSaved] = useState(true);

  const change = (patch: Partial<Draft>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setSaved(true);
    } catch {
      setSaved(false);
    }
  };

  useEffect(() => {
    if (!running) return;
    let last = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      // Tab bị ẩn có thể chỉ chạy mỗi phút một lần; máy ngủ lâu hơn thế thì không tính giờ.
      const passed = Math.min(now - last, 90_000);
      last = now;
      setDraft((current) => {
        const next = { ...current, usedMs: current.usedMs + passed };
        try {
          localStorage.setItem(key, JSON.stringify(next));
        } catch {
          // Lần gõ tiếp theo sẽ báo nếu vẫn không lưu được.
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, key]);

  const [state, submit, pending] = useActionState(async () => {
    setRunning(false);
    const result = await submitEssay({
      promptId, parentId, essay: draft.essay, minutes: draft.usedMs / 60_000, prompt: draft.prompt, task: draft.task,
    }).catch(() => ({ id: undefined, error: "Mất kết nối. Bài nháp vẫn còn trong máy, thử lại." }));
    if (result.id) {
      localStorage.removeItem(key);
      router.push(`/viet/${result.id}?cham=1`);
    }
    return result;
  }, {} as { id?: number; error?: string });

  const words = countWords(draft.essay);
  const left = TIME_LIMIT[draft.task] * 60 - Math.floor(draft.usedMs / 1000);

  return (
    <form action={submit} className="form editor">
      {custom && (
        <>
          <label>
            Loại bài
            <select value={draft.task} onChange={(e) => change({ task: Number(e.target.value) as Task })}>
              <option value={2}>Task 2, bài luận</option>
              <option value={1}>Task 1, mô tả biểu đồ</option>
            </select>
          </label>
          <label>
            Đề bài
            <textarea rows={5} lang="en" maxLength={MAX_PROMPT} value={draft.prompt}
              onChange={(e) => change({ prompt: e.target.value })} />
          </label>
          {draft.task === 1 && (
            <p className="muted">AI không thấy biểu đồ. Gõ số liệu chính vào ô đề để AI kiểm được số.</p>
          )}
        </>
      )}
      <label>
        Bài viết
        <textarea className="essay" lang="en" spellCheck={false} autoCapitalize="off" maxLength={MAX_ESSAY}
          readOnly={pending} value={draft.essay}
          onChange={(e) => {
            change({ essay: e.target.value });
            setRunning(true);
          }} />
      </label>
      <div className="toolbar">
        <span className="amount">{words} / {MIN_WORDS[draft.task]} từ</span>
        <span className={left < 0 ? "amount error" : "amount"} role="timer">{clock(left)}</span>
        <button type="button" className="link-button" onClick={() => setRunning(!running)}>
          {running ? "Tạm dừng" : "Chạy giờ"}
        </button>
        <button className="button" disabled={pending || state.id !== undefined}>
          {pending ? "Đang nộp…" : canGrade ? "Nộp và chấm" : "Nộp bài"}
        </button>
      </div>
      <p role="status" className={state.error || !saved ? "error" : "muted"}>
        {state.error ?? (saved
          ? "Bài nháp tự lưu trong trình duyệt này."
          : "Trình duyệt không lưu được bài nháp. Chép bài ra nơi khác trước khi đóng trang.")}
      </p>
    </form>
  );
}
