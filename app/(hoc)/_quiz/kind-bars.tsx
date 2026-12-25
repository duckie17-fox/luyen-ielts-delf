import { accuracyByKind } from "@/lib/quiz/grade";
import type { Attempt } from "@/lib/quiz/attempts";
import { KIND_NAMES } from "@/lib/quiz/types";
import { Bar } from "../bar";

const RECENT = 10;

/** Dạng câu yếu nhất nằm trên cùng. */
export function KindBars({ attempts, title }: { attempts: Attempt[]; title: string }) {
  const kinds = accuracyByKind(attempts.slice(0, RECENT).flatMap((attempt) => attempt.marks));
  if (kinds.length === 0) return null;
  return (
    <section className="section sheet">
      <h2>{title}</h2>
      <dl className="bars">
        {kinds.map(({ kind, correct, total }) => (
          <div key={kind}>
            <dt>{KIND_NAMES[kind]}</dt>
            <dd>
              <Bar value={correct} max={total} label={KIND_NAMES[kind]} />
              <span>{correct}/{total}</span>
            </dd>
          </div>
        ))}
      </dl>
      <p className="muted">Tính trên {Math.min(RECENT, attempts.length)} lượt gần nhất.</p>
    </section>
  );
}
