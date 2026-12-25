"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { hint, sameButMarks, splitExample, type Lang } from "@/lib/vocab/cards";
import type { SessionCard } from "@/lib/vocab/deck";
import { sameAnswer } from "@/lib/writing/text";
import { AccentInput } from "../accent-input";
import { Steps } from "../steps";
import { useSpeech } from "../use-speech";
import { logVocab, rateCard } from "./actions";

const MAX_CARD_MS = 60_000; // rời máy giữa chừng thì không tính cả buổi
type Entry = SessionCard & { again?: boolean };
type Step = "ready" | "learn" | "type" | "right" | "wrong" | "done";

export function Session({ cards, lang, moreHref, empty }: {
  cards: SessionCard[]; lang: Lang; moreHref: string; empty: React.ReactNode;
}) {
  const [queue, setQueue] = useState<Entry[]>(cards); // giữ nguyên danh sách trong một lượt
  const [index, setIndex] = useState(0);
  const [step, setStep] = useState<Step>("ready");
  const [answer, setAnswer] = useState("");
  const [error, setError] = useState("");
  const [finished, setFinished] = useState(0);
  const [saving, setSaving] = useState(false);
  const time = useRef({ total: 0, since: 0 });
  const { say, problem } = useSpeech();
  const card = queue[index];
  const { before, answer: hidden, after } = splitExample(card?.example ?? "");
  const fresh = cards.filter((c) => c.fresh).length;

  const tick = () => {
    const now = Date.now();
    if (time.current.since) time.current.total += Math.min(MAX_CARD_MS, now - time.current.since);
    time.current.since = now;
  };
  const open = (entry: Entry) => {
    setAnswer("");
    setError("");
    setStep(entry.fresh && !entry.again ? "learn" : "type");
  };

  async function rate(correct: boolean) {
    setStep(correct ? "right" : "wrong");
    if (card.again) return; // lượt gõ lại trong buổi không đổi lịch ôn
    setSaving(true);
    const saved = await rateCard(card.id, card.box, correct).catch(() => ({ error: "Mất kết nối, thẻ này chưa lưu." }));
    setSaving(false);
    setError(saved.error ?? "");
  }
  function check() {
    tick();
    void rate([hidden, ...(card.also ?? [])].some((accepted) => sameAnswer(answer, accepted)));
  }
  async function finish(count: number) {
    tick();
    setFinished(count);
    setStep("done");
    const logged = await logVocab(lang, time.current.total / 60_000, count).catch(() => ({ error: "Mất kết nối, chưa ghi được giờ học." }));
    setError(logged.error ?? "");
  }
  function next() {
    tick();
    const rest = step === "wrong" ? [...queue, { ...card, again: true }] : queue;
    setQueue(rest);
    if (index + 1 === rest.length) return void finish(cards.length);
    setIndex(index + 1);
    open(rest[index + 1]);
  }
  if (step === "done") {
    return (
      <div className="section" role="status">
        <p className="big">Xong {finished} thẻ</p>
        <p>Thẻ nhớ đúng quay lại sau 1, 3, 7, 21 rồi 60 ngày. Thẻ sai quay lại ngày mai.</p>
        {error && <p className="error">{error}</p>}
        <p><Link href={moreHref}>Học thêm một đợt thẻ mới</Link></p>
      </div>
    );
  }
  if (step === "ready") {
    if (cards.length === 0) return empty;
    return (
      <div className="section">
        <dl className="figures session-size">
          {cards.length - fresh > 0 && <div><dt>thẻ ôn</dt><dd>{cards.length - fresh}</dd></div>}
          {fresh > 0 && <div><dt>thẻ mới</dt><dd>{fresh}</dd></div>}
        </dl>
        <p className="muted">Gõ lại cụm từ còn thiếu trong câu. Khoảng {Math.max(2, Math.round(cards.length * 0.6))} phút.</p>
        <div><button className="button" onClick={() => { tick(); open(card); }}>Bắt đầu</button></div>
      </div>
    );
  }

  const usedOther = step === "right" && card.also?.some((other) => sameAnswer(answer, other));
  const reviewed = Math.min(cards.length, step === "right" || step === "wrong" ? index + 1 : index);
  const sayButton = (text: string) => (
    <button type="button" className="say" lang={lang} onClick={() => say(text, lang)}>{text}</button>
  );
  const full = (
    <div className="vocab-full">
      <p className="big">{sayButton(card.term)}</p>
      <p>{card.meaning}</p>
      <p>{sayButton(before + hidden + after)}</p>
      {card.translation && <p className="muted">{card.translation}</p>}
      {card.also && <p className="muted">Cũng đúng: <span lang={lang}>{card.also.join(", ")}</span></p>}
      <p>{card.note}</p>
      {problem && <p className="error" role="status">{problem}</p>}
    </div>
  );
  return (
    <div className="section vocab">
      <Steps name="Thẻ" at={index} of={queue.length} note={card.again ? "gõ lại thẻ vừa sai" : card.fresh ? "thẻ mới" : undefined} />
      {step === "learn" && (
        <>
          {full}
          <div><button key={card.id} className="button" autoFocus onClick={() => { tick(); setStep("type"); }}>Che đi và gõ lại</button></div>
        </>
      )}
      {step === "type" && (
        <form key={index} className="form" onSubmit={(event) => { event.preventDefault(); if (answer.trim()) check(); }}>
          <p className="big">{card.meaning}</p>
          <p className="review-sentence" lang={lang}>{before}<span className="blank">{hint(hidden)}</span>{after}</p>
          <AccentInput label="Gõ phần còn thiếu" value={answer} onChange={setAnswer} lang={lang} />
          <div className="toolbar">
            <button className="button">Kiểm tra</button>
            <button type="button" className="link-button" onClick={() => { tick(); void rate(false); }}>Chưa nhớ</button>
          </div>
        </form>
      )}
      {(step === "right" || step === "wrong") && (
        <>
          <div role="status" className={step === "wrong" ? "answer off" : "answer"}>
            <p className={step === "wrong" ? "error" : undefined}>
              {usedOther ? `“${answer.trim()}” cũng đúng. Cụm của thẻ này: `
                : step === "right" ? "Đúng: "
                : !answer.trim() ? "Đáp án: "
                : sameButMarks(answer, hidden, sameAnswer) ? "Chỉ sai dấu. Đáp án: " : `“${answer.trim()}” chưa đúng. Đáp án: `}
              <strong lang={lang}>{hidden}</strong>
            </p>
          </div>
          {full}
          {error && <p className="error" role="status">{error}</p>}
          <div className="toolbar">
            <button className="button" autoFocus disabled={saving} onClick={next}>
              {index + 1 < queue.length || step === "wrong" ? "Thẻ tiếp" : "Kết thúc"}
            </button>
            {step === "wrong" && answer.trim() && (
              <button className="link-button" disabled={saving} onClick={() => rate(true)}>Câu của anh cũng đúng</button>
            )}
          </div>
        </>
      )}
      {reviewed > 0 && <div><button className="link-button" disabled={saving} onClick={() => finish(reviewed)}>Dừng ở đây</button></div>}
    </div>
  );
}
