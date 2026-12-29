"use client";

import type { HanziCard } from "@/lib/vocab/cards";
import { useSpeech } from "../use-speech";

/** Mặt sau của thẻ: chữ, cách đọc, âm Hán Việt, nghĩa và câu ví dụ. */
export function WordCard({ card }: { card: HanziCard }) {
  const { say, problem } = useSpeech();
  const example = card.example.replace(/[[\]]/g, "");
  return (
    <div className="vocab-full hanzi-card">
      <p className="big"><button type="button" className="say" lang="zh" onClick={() => say(card.term, "zh")}>{card.term}</button></p>
      <p><span lang="zh-Latn">{card.pinyin}</span>, Hán Việt: {card.hanviet}</p>
      <p><strong>{card.meaning}</strong></p>
      <div>
        <p><button type="button" className="say" lang="zh" onClick={() => say(example, "zh")}>{example}</button></p>
        <p className="muted" lang="zh-Latn">{card.examplePinyin}</p>
        <p className="muted">{card.translation}</p>
      </div>
      <p>{card.note}</p>
      {problem && <p className="error" role="status">{problem}</p>}
    </div>
  );
}
