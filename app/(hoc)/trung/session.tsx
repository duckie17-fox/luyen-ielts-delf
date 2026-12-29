"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { HanziCard } from "@/lib/vocab/cards";
import type { SessionCard } from "@/lib/vocab/deck";
import { Steps } from "../steps";
import { logVocab, rateCard } from "../tu-vung/actions";
import { useSpeech } from "../use-speech";
import { PadHelp, startSwiping, stopSwiping, WordPad } from "./hanzi-pad";
import { WordCard } from "./word-card";

const MAX_CARD_MS = 120_000; // rời máy giữa chừng thì không tính cả buổi
type Entry = SessionCard<HanziCard> & { again?: boolean };
/** learn: viết theo chữ mờ; write: tự viết lại từ trí nhớ. */
type Step = "ready" | "learn" | "write" | "right" | "wrong" | "done";

export function HanziSession({ cards, moreHref, first, empty }: { cards: SessionCard<HanziCard>[]; moreHref: string; first: boolean; empty: React.ReactNode }) {
  const [queue, setQueue] = useState<Entry[]>(cards); // giữ nguyên danh sách trong một lượt
  const [index, setIndex] = useState(0);
  const [step, setStep] = useState<Step>("ready");
  const [error, setError] = useState("");
  const [finished, setFinished] = useState(0);
  const [saving, setSaving] = useState(false);
  const time = useRef({ total: 0, since: 0 });
  const { say } = useSpeech();
  const card = queue[index];
  const fresh = cards.filter((c) => c.fresh).length;

  // Đang viết thì con trỏ được giữ lại; hết phần viết phải trả con trỏ để bấm nút.
  const writing = step === "learn" || step === "write";
  useEffect(() => { if (!writing) stopSwiping(); }, [writing]);
  useEffect(() => stopSwiping, []);

  const tick = () => {
    const now = Date.now();
    if (time.current.since) time.current.total += Math.min(MAX_CARD_MS, now - time.current.since);
    time.current.since = now;
  };
  const open = (entry: Entry) => {
    setError("");
    setStep(entry.fresh && !entry.again ? "learn" : "write");
    startSwiping();
    void say(entry.term, "zh");
  };
  async function rate(correct: boolean) {
    tick();
    setStep(correct ? "right" : "wrong");
    if (card.again) return; // lượt viết lại trong buổi không đổi lịch ôn
    setSaving(true);
    const saved = await rateCard(card.id, card.box, correct).catch(() => ({ error: "Mất kết nối, thẻ này chưa lưu." }));
    setSaving(false);
    setError(saved.error ?? "");
  }
  async function finish(count: number) {
    tick();
    setFinished(count);
    setStep("done");
    const logged = await logVocab("zh", time.current.total / 60_000, count).catch(() => ({ error: "Mất kết nối, chưa ghi được giờ học." }));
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
        <p className="big">Xong {finished} từ</p>
        <p>Từ nhớ đúng quay lại sau 1, 3, 7, 21 rồi 60 ngày. Từ chưa nhớ quay lại ngày mai.</p>
        {error && <p className="error">{error}</p>}
        <p><Link href={moreHref}>Học thêm một đợt từ mới</Link></p>
      </div>
    );
  }
  if (step === "ready") {
    if (cards.length === 0) return empty;
    return (
      <div className="section">
        <dl className="figures session-size">
          {cards.length - fresh > 0 && <div><dt>từ ôn</dt><dd>{cards.length - fresh}</dd></div>}
          {fresh > 0 && <div><dt>từ mới</dt><dd>{fresh}</dd></div>}
        </dl>
        {first && <p>Lần đầu thì đọc bài <Link href="/bai-hoc/zh-strokes">Nét chữ và thứ tự viết</Link> trước, 6 phút.</p>}
        <PadHelp />
        <div><button className="button" onClick={() => { tick(); open(card); }}>Bắt đầu</button></div>
      </div>
    );
  }

  const answered = step === "right" || step === "wrong";
  const reviewed = Math.min(cards.length, answered ? index + 1 : index);
  return (
    <div className="section vocab">
      <Steps name="Từ" at={index} of={queue.length} note={card.again ? "viết lại từ vừa sai" : card.fresh ? "từ mới" : undefined} />
      {step === "learn" && (
        <div className="hanzi-work">
          <div className="section">
            <p>Viết theo chữ mờ, đúng thứ tự nét.</p>
            <WordPad key={`${index}-learn`} term={card.term} guide onDone={() => { tick(); setStep("write"); }} />
          </div>
          <WordCard card={card} />
        </div>
      )}
      {step === "write" && (
        <div className="hanzi-work">
          <WordPad key={`${index}-write`} term={card.term} guide={false} onDone={(hinted) => { void rate(hinted === 0); }} />
          <div className="section">
            <p className="big">{card.meaning}</p>
            <p>
              <button type="button" className="say" lang="zh-Latn" onClick={() => { void say(card.term, "zh"); }}>{card.pinyin}</button>, Hán Việt: {card.hanviet}
            </p>
            <p>Tự viết lại từ trí nhớ.</p>
            <div><button type="button" className="link-button" onClick={() => { void rate(false); }}>Chưa nhớ</button></div>
          </div>
        </div>
      )}
      {answered && (
        <>
          <div role="status" className={step === "wrong" ? "answer off" : "answer"}>
            <p>{step === "right" ? "Nhớ đúng, đủ nét." : "Có nét phải nhờ gợi ý, từ này sẽ quay lại cuối lượt."}</p>
          </div>
          <WordCard card={card} />
          {error && <p className="error" role="status">{error}</p>}
          <div className="toolbar">
            <button className="button" autoFocus disabled={saving} onClick={next}>
              {index + 1 < queue.length || step === "wrong" ? "Từ tiếp" : "Kết thúc"}
            </button>
            {step === "wrong" && (
              <button className="link-button" disabled={saving} onClick={() => { void rate(true); }}>Anh nhớ đúng, chỉ trượt tay</button>
            )}
          </div>
        </>
      )}
      {reviewed > 0 && <div><button className="link-button" disabled={saving} onClick={() => finish(reviewed)}>Dừng ở đây</button></div>}
    </div>
  );
}
