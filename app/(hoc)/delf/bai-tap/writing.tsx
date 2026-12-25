"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useState } from "react";
import type { WritingTask } from "@/lib/delf";
import { correctionMessage } from "@/lib/writing/correction";
import { countWords } from "@/lib/writing/text";
import { ChatLinks, CopyButton } from "../../copy-button";
import { clock, useDraft } from "../../use-draft";
import { Checklist } from "./checklist";

const EMPTY: { texts: string[]; usedMs: number } = { texts: [], usedMs: 0 };

function Writing({ level, tasks }: { level: string; tasks: WritingTask[] }) {
  const { draft, change, saved, running, setRunning, clear } = useDraft(`delf-viet-${level}`, EMPTY, true);
  const [done, setDone] = useState(false);
  const total = tasks.reduce((sum, task) => sum + task.minutes, 0);
  const text = (i: number) => draft.texts[i] ?? "";
  const edit = (i: number, value: string) => {
    if (!running) setRunning(true);
    change({ texts: tasks.map((_, j) => (j === i ? value : text(j))) });
  };
  const time = clock(total, draft.usedMs);
  return (
    <>
      <p className={time.late ? "error" : "muted"} role="timer">{time.text}{draft.usedMs === 0 && ", đồng hồ chạy khi anh bắt đầu gõ"}</p>
      {tasks.map((task, i) => {
        const words = countWords(text(i));
        return (
          <section className="section sheet" key={task.title}>
            <h2 lang="fr">{task.title}</h2>
            <p className="prompt" lang="fr">{task.instruction}</p>
            <details><summary>Đề nghĩa là gì</summary><p>{task.help}</p></details>
            <label>
              Bài viết
              <textarea rows={i === 0 && level === "A1" ? 10 : 9} lang="fr" spellCheck={false} maxLength={3000} value={text(i)} readOnly={done}
                onChange={(event) => edit(i, event.target.value)} />
            </label>
            <p className="muted">{words} từ, đề yêu cầu từ {task.minWords}.{!saved && " Trình duyệt chưa lưu được nháp."}</p>
            {done && (
              <div className="section model">
                <h3>Bài mẫu</h3>
                <p className="prompt" lang="fr">{task.sample}</p>
                <h3>Để ý trong bài mẫu</h3>
                <ul>{task.notes.map((note) => <li key={note}>{note}</li>)}</ul>
              </div>
            )}
          </section>
        );
      })}
      {done && (
        <section className="section sheet">
          <h2>Nhờ Gemini hoặc Claude sửa</h2>
          <ol className="todo">
            <li>
              <p>Chép đề và bài viết, kèm yêu cầu sửa từng lỗi.</p>
              <div className="toolbar"><CopyButton quiet label="Chép bài và lời nhờ sửa" text={correctionMessage({
                lang: "fr", exam: `DELF ${level} writing`, tasks: tasks.map((task) => `${task.instruction} (at least ${task.minWords} words)`),
                texts: tasks.map((_, i) => text(i)),
              })} /></div>
            </li>
            <li>Mở <ChatLinks />, dán vào rồi gửi.</li>
            <li>Đọc nhận xét, rồi <Link href="/so-loi/them?tieng=fr" target="_blank">dán câu trả lời vào Sổ lỗi</Link> để ôn lại các lỗi.</li>
          </ol>
        </section>
      )}
      {done ? (
        <section className="section sheet">
          <h2>Tự chấm</h2>
          <Checklist level={level} part="viet" titles={tasks.map((task) => task.title)} lists={tasks.map((task) => task.checklist)}
            texts={tasks.map((_, i) => text(i))} minutes={() => draft.usedMs / 60_000} onSaved={clear} />
        </section>
      ) : (
        <div>
          <button className="button" disabled={tasks.every((_, i) => !text(i).trim())} onClick={() => { setRunning(false); setDone(true); }}>
            Viết xong, xem bài mẫu
          </button>
        </div>
      )}
    </>
  );
}

export const WritingLoader = dynamic(() => Promise.resolve(Writing), { ssr: false, loading: () => <p className="muted">Đang mở đề…</p> });
