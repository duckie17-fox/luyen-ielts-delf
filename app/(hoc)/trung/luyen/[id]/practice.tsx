"use client";

import { useEffect, useState } from "react";
import { PadHelp, stopSwiping, WordPad } from "../../hanzi-pad";

export function Practice({ term }: { term: string }) {
  const [guide, setGuide] = useState(true);
  const [round, setRound] = useState(0);
  useEffect(() => stopSwiping, []);
  return (
    <div className="section">
      <label className="check"><input type="checkbox" checked={guide} onChange={(event) => setGuide(event.target.checked)} /> Hiện chữ mờ để viết theo</label>
      <WordPad key={`${round}-${guide}`} term={term} guide={guide} onDone={() => setRound(round + 1)} />
      {round > 0 && <p role="status">Đã viết {round} lần.</p>}
      <PadHelp />
    </div>
  );
}
