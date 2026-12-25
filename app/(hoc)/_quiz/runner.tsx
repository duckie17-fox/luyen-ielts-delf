"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useActionState, useState } from "react";
import { flushSync } from "react-dom";
import { numbersOf, partNumbers, type Answers, type Part } from "@/lib/quiz/types";
import { clock, useDraft } from "../use-draft";
import { submitQuiz } from "./actions";
import { LimitNote, PassageHeading } from "./passage";
import { ExamPlayer, PracticePlayer, type Track } from "./player";
import { Questions } from "./questions";

export type RunnerProps = {
  title: string;
  testId: string; part: number | null; parts: Part[]; limit: number; lang: "en" | "fr"; partName: string;
  /** Có khi là đề nghe, mỗi phần một file. */
  tracks?: Track[];
  practice: boolean;
  /** Số câu cần đúng để đạt đích. exact: đủ câu để quy ra band, không thì chỉ là nhịp nên giữ. */
  goal?: { band: string; correct: number; exact: boolean };
};

const CHECK_MINUTES = 2; // thi máy có 2 phút soát sau khi hết băng

export function Runner({ title, testId, part, parts, limit, lang, partName, tracks, practice, goal }: RunnerProps) {
  const router = useRouter();
  const home = `/${usePathname().split("/")[1]}`;
  const exam = tracks !== undefined && !practice;
  const { draft, change, saved, running, setRunning, clear } = useDraft<{
    usedMs: number; answers: Answers; track: number; at: number; endedMs: number | null;
  }>(
    `lam:${testId}-${part ?? "ca-de"}${practice ? "-luyen" : ""}`,
    { usedMs: 0, answers: {}, track: 0, at: 0, endedMs: null }, !tracks,
  );
  const resuming = draft.usedMs > 0;
  // Trình duyệt chỉ cho phát tiếng sau một lần bấm, nên đề nghe luôn hỏi lại trước khi nghe tiếp.
  const [started, setStarted] = useState(resuming && !tracks);
  const [open, setOpen] = useState(draft.track);
  const [view, setView] = useState<"passage" | "questions">("passage"); // chỉ có tác dụng trên màn hình hẹp

  const numbers = parts.map(partNumbers);
  const all = numbers.flat();
  const blank = all.filter((n) => !draft.answers[n]?.trim()).length;
  const label = (index: number) => `${partName} ${part ?? index + 1}`;

  const [state, submit, pending] = useActionState(async (previous: { url?: string; error?: string }) => {
    if (blank > 0 && blank < all.length && !window.confirm(`Còn ${blank} câu trống. Nộp luôn?`)) return previous;
    if (exam && draft.endedMs === null && !window.confirm("Băng chưa phát hết. Nộp luôn?")) return previous;
    setRunning(false);
    const result = await submitQuiz({ testId, part, answers: draft.answers, minutes: draft.usedMs / 60_000 })
      .catch(() => ({ url: undefined, error: "Mất kết nối. Bài làm vẫn còn trong máy, thử lại." }));
    if (result.url) {
      clear();
      router.push(result.url);
    }
    return result;
  }, {});

  if (!started) {
    return (
      <div className="cover">
        <dl className="figures">
          <div><dt>câu</dt><dd>{all.length}</dd></div>
          <div><dt>{tracks ? "phút, khoảng" : "phút"}</dt><dd>{limit}</dd></div>
          {parts.length > 1 && <div><dt>{partName.toLowerCase()}</dt><dd>{parts.length}</dd></div>}
          {goal && <div className="goal"><dt>{goal.exact ? `câu đúng để đạt ${goal.band}` : `câu nên đúng, theo nhịp ${goal.band}`}</dt><dd>{goal.correct}</dd></div>}
        </dl>
        <ul>
          <li>
            {exam ? "Băng phát một lần, không dừng và không tua được, giống thi thật. Đeo tai nghe và thử âm lượng trước."
              : tracks ? "Nghe lại, tua và đổi tốc độ thoải mái."
              : "Đồng hồ chạy khi anh bấm bắt đầu."}
          </li>
          <li>Câu nào cũng nên có đáp án, vì trả lời sai không bị trừ điểm.</li>
          <li>Câu trả lời tự lưu trong trình duyệt này. Rời ra rồi mở lại vẫn làm tiếp được.</li>
        </ul>
        <button className="button" onClick={() => { setStarted(true); setRunning(true); }}>
          {resuming ? "Làm tiếp từ chỗ dở" : "Bắt đầu làm bài"}
        </button>
      </div>
    );
  }

  const go = (index: number, n?: number) => {
    flushSync(() => {
      setOpen(index);
      if (n !== undefined) setView("questions");
    });
    const target = n === undefined ? null : document.getElementById(`cau-${n}`);
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "center" });
  };
  const left = clock(
    draft.endedMs === null ? limit : CHECK_MINUTES,
    draft.usedMs - (draft.endedMs ?? 0),
  );

  return (
    <form action={submit} className="exam">
      <div className="exam-bar">
        <Link className="quit" href={home} aria-label="Rời bài">←<span> Rời bài</span></Link>
        <span className="exam-title">{title}</span>
        {(!tracks || draft.endedMs !== null) && (
          <span className={left.late ? "amount error" : "amount"} role="timer">{left.text}</span>
        )}
        {draft.endedMs !== null && <span>Hết băng, soát lại chính tả và số nhiều.</span>}
        {exam && draft.endedMs === null && (
          <ExamPlayer
            tracks={tracks} start={{ track: draft.track, at: draft.at }}
            onPlace={(place) => {
              if (place.track !== draft.track) setOpen(place.track);
              change(place);
            }}
            onEnd={() => change({ endedMs: draft.usedMs })}
          />
        )}
        {tracks && practice && <PracticePlayer key={open} track={tracks[open]} />}
        {!tracks && (
          <button type="button" className="link-button" onClick={() => setRunning(!running)}>
            {running ? "Tạm dừng" : "Chạy giờ"}
          </button>
        )}
        <span className="muted">{goal && `Đích ${goal.band}: đúng ${goal.correct}/${all.length}. `}Còn {blank} câu trống</span>
        <button className="button" disabled={pending || state.url !== undefined}>{pending ? "Đang nộp…" : "Nộp bài"}</button>
      </div>
      {!tracks && (
        <div className="exam-tabs" role="group" aria-label="Đang xem">
          <button type="button" aria-pressed={view === "passage"} onClick={() => setView("passage")}>Bài đọc</button>
          <button type="button" aria-pressed={view === "questions"} onClick={() => setView("questions")}>Câu hỏi</button>
        </div>
      )}
      {(state.error || !saved) && (
        <p role="alert" className="error">
          {state.error ?? "Trình duyệt không lưu được bài làm. Đừng đóng trang này trước khi nộp."}
        </p>
      )}
      {parts.map((item, i) => (
        <div className={tracks ? "exam-panes solo" : "exam-panes"} data-view={tracks ? undefined : view} key={item.title} hidden={i !== open}>
          {!tracks && (
            <article className="pane passage" tabIndex={0} aria-label={`Bài đọc ${item.title}`}>
              <PassageHeading part={item} label={label(i)} lang={lang} />
              {item.paragraphs.map(({ label: letter, text }) => (
                <p key={text} lang={lang}>{letter && <b>{letter} </b>}{text}</p>
              ))}
            </article>
          )}
          <div className="pane questions" tabIndex={0} role="region" aria-label={`Câu hỏi của ${item.title}`}>
            {tracks && <PassageHeading part={item} label={label(i)} lang={lang} />}
            {item.groups.map((group) => {
              const own = numbersOf(group);
              return (
                <section className="group" key={own[0]}>
                  <h3>Câu {own[0]}–{own.at(-1)}</h3>
                  <p lang={lang}>{group.instruction}</p>
                  {"limit" in group && <LimitNote limit={group.limit} number={group.number} audio={tracks !== undefined} />}
                  <div className="group" lang={lang}>
                    <Questions
                      group={group} answers={draft.answers}
                      onChange={(patch) => change({ answers: { ...draft.answers, ...patch } })}
                    />
                  </div>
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
              <button type="button" className="map-part" aria-pressed={i === open} onClick={() => go(i)}>{label(i)}</button>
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
