"use client";

import { useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { flushSync } from "react-dom";
import { numbersOf, partNumbers, type Answers, type Part } from "@/lib/quiz/types";
import { clock, useDraft } from "../../use-draft";
import { submitQuiz } from "../actions";
import { LimitNote, PassageHeading } from "../passage";
import { Questions } from "./questions";

type Props = { testId: string; part: number | null; parts: Part[]; limit: number };

export function Runner({ testId, part, parts, limit }: Props) {
  const router = useRouter();
  const { draft, change, saved, running, setRunning, clear } = useDraft<{ usedMs: number; answers: Answers }>(
    `lam:${testId}-${part ?? "ca-de"}`, { usedMs: 0, answers: {} }, true,
  );
  const [started, setStarted] = useState(draft.usedMs > 0);
  const [open, setOpen] = useState(0);

  const numbers = parts.map(partNumbers);
  const all = numbers.flat();
  const blank = all.filter((n) => !draft.answers[n]?.trim()).length;
  const time = clock(limit, draft.usedMs);

  const [state, submit, pending] = useActionState(async (previous: { id?: number; error?: string }) => {
    if (blank > 0 && blank < all.length && !window.confirm(`Còn ${blank} câu trống. Nộp luôn?`)) return previous;
    setRunning(false);
    const result = await submitQuiz({ testId, part, answers: draft.answers, minutes: draft.usedMs / 60_000 })
      .catch(() => ({ id: undefined, error: "Mất kết nối. Bài làm vẫn còn trong máy, thử lại." }));
    if (result.id) {
      clear();
      router.push(`/doc/${result.id}`);
    }
    return result;
  }, {});

  if (!started) {
    return (
      <div className="notice">
        <p>{all.length} câu trong {limit} phút. Đồng hồ chạy khi anh bấm bắt đầu, câu trả lời tự lưu trong trình duyệt này.</p>
        <p>Câu nào cũng nên có đáp án, vì trả lời sai không bị trừ điểm.</p>
        <button className="button" onClick={() => { setStarted(true); setRunning(true); }}>Bắt đầu làm bài</button>
      </div>
    );
  }

  const go = (index: number, n?: number) => {
    flushSync(() => setOpen(index));
    const target = n === undefined ? null : document.getElementById(`cau-${n}`);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "center" });
  };

  return (
    <form action={submit} className="exam">
      <div className="exam-bar">
        <span className={time.late ? "amount error" : "amount"} role="timer">{time.text}</span>
        <button type="button" className="link-button" onClick={() => setRunning(!running)}>
          {running ? "Tạm dừng" : "Chạy giờ"}
        </button>
        <span className="muted">Còn {blank} câu trống</span>
        <button className="button" disabled={pending || state.id !== undefined}>{pending ? "Đang nộp…" : "Nộp bài"}</button>
      </div>
      {(state.error || !saved) && (
        <p role="alert" className="error">
          {state.error ?? "Trình duyệt không lưu được bài làm. Đừng đóng trang này trước khi nộp."}
        </p>
      )}
      {parts.map((item, i) => (
        <div className="exam-panes" key={item.title} hidden={i !== open}>
          <article className="pane passage" tabIndex={0} aria-label={`Bài đọc ${item.title}`}>
            <PassageHeading part={item} number={part ?? i + 1} />
            {item.paragraphs.map(({ label, text }) => (
              <p key={text} lang="en">{label && <b>{label} </b>}{text}</p>
            ))}
          </article>
          <div className="pane questions" tabIndex={0} role="region" aria-label={`Câu hỏi của ${item.title}`}>
            {item.groups.map((group) => {
              const own = numbersOf(group);
              return (
                <section className="group" key={own[0]}>
                  <h3>Câu {own[0]}–{own.at(-1)}</h3>
                  <p lang="en">{group.instruction}</p>
                  {group.kind === "gap" && <LimitNote limit={group.limit} />}
                  <Questions
                    group={group} answers={draft.answers}
                    onChange={(patch) => change({ answers: { ...draft.answers, ...patch } })}
                  />
                </section>
              );
            })}
          </div>
        </div>
      ))}
      <nav className="exam-map" aria-label="Các câu">
        {numbers.map((own, i) => (
          <div key={own[0]}>
            {parts.length > 1 && (
              <button type="button" className="map-part" aria-pressed={i === open} onClick={() => go(i)}>Bài {i + 1}</button>
            )}
            {own.map((n) => (
              <button
                type="button" key={n} className={draft.answers[n]?.trim() ? "map-n done" : "map-n"}
                aria-label={`Câu ${n}, ${draft.answers[n]?.trim() ? "đã trả lời" : "còn trống"}`} onClick={() => go(i, n)}
              >
                {n}
              </button>
            ))}
          </div>
        ))}
      </nav>
    </form>
  );
}
