import { markEvidence } from "@/lib/quiz/grade";
import type { AnswerKey, Script, Timing } from "@/lib/quiz/types";

type Part = { lines: Script["parts"][number]["lines"]; pieces: Timing["parts"][number]["pieces"] };

/** Đoạn âm thanh chứa dẫn chứng: từ đầu câu có dẫn chứng tới hết câu cuối của nó. */
export function clipOf({ lines, pieces }: Part, evidence: string | null) {
  if (!evidence) return null;
  for (const [index, line] of lines.entries()) {
    if (!("text" in line) || line.who === "narrator") continue;
    const start = line.text.indexOf(evidence);
    if (start < 0) continue;
    const own = pieces.filter((piece) => piece.line === index);
    const first = own.findLast((piece) => piece.from <= start) ?? own[0];
    const last = own.findLast((piece) => piece.from < start + evidence.length) ?? own.at(-1);
    return first && last ? { "data-at": Math.max(0, first.at - 0.15), "data-end": last.end + 0.15 } : null;
  }
  return null;
}

export function Transcript({ part, numbers, answers, right, lang, heading }: {
  part: Part; numbers: number[]; answers: AnswerKey; right: Set<number>; lang: string; heading: React.ReactNode;
}) {
  return (
    <article className="passage" tabIndex={0} aria-label="Lời thoại">
      {heading}
        {part.lines.map((line, index) => {
          if (!("text" in line) || line.who === "narrator") return null;
          const own = part.pieces.filter((piece) => piece.line === index);
          return (
            <div className="line" key={index}>
              <button type="button" className="play" aria-label={`Nghe lượt nói này của ${line.who}`}
                data-at={own[0]?.at} data-end={own.at(-1)?.end}>▶</button>
              <p lang={lang}>
                <b>{line.who}: </b>
                {markEvidence(line.text, numbers, answers).map((piece, i) => piece.numbers.length === 0 ? piece.text : (
                  <mark key={i} className={piece.numbers.every((n) => right.has(n)) ? "ok" : undefined}>
                    {piece.first.map((n) => <a key={n} id={`dan-chung-${n}`} href={`#cau-${n}`} aria-label={`Câu ${n}`}>{n}</a>)}
                    {piece.text}
                  </mark>
                ))}
              </p>
            </div>
          );
        })}
    </article>
  );
}
