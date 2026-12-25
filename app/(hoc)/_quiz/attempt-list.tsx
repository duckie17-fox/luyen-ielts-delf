import Link from "next/link";
import { dayInVietnam, formatBand } from "@/lib/dates";
import type { Attempt } from "@/lib/quiz/attempts";
import { attemptTitle, resultUrl } from "@/lib/quiz/tests";

export function AttemptList({ attempts, empty }: { attempts: Attempt[]; empty: string }) {
  return (
    <section className="section sheet">
      <h2>Bài đã làm</h2>
      {attempts.length === 0 ? <p className="muted">{empty}</p> : (
        <ul className="rows">
          {attempts.map((attempt) => (
            <li key={attempt.id}>
              <div>
                <Link href={resultUrl(attempt.test, attempt.id)}>{attemptTitle(attempt.test, attempt.part)}</Link>
                <div className="muted">{dayInVietnam(attempt.created_at)} · {attempt.minutes} phút</div>
              </div>
              <strong className="amount">
                {attempt.correct}/{attempt.marks.length}
                {attempt.band !== null && <> <span className="muted">band {formatBand(attempt.band)}</span></>}
                {attempt.points !== null && ` · ${formatBand(attempt.points)}/25`}
              </strong>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
