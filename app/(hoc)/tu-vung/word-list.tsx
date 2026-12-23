"use client";

import type { Card, Lang } from "@/lib/vocab/cards";
import { useSpeech } from "../use-speech";

export function WordList({ cards, lang }: { cards: (Pick<Card, "id" | "term" | "meaning"> & { status: string })[]; lang: Lang }) {
  const { say, problem } = useSpeech();
  return (
    <>
      {problem && <p className="error" role="status">{problem}</p>}
      <ul className="rows">
        {cards.map((card) => (
          <li key={card.id}>
            <div>
              <button className="say" lang={lang} onClick={() => say(card.term, lang)}>{card.term}</button>
              <div className="muted">{card.meaning}</div>
            </div>
            <span className="muted">{card.status}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
