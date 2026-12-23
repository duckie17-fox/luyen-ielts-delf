import type { Metadata } from "next";
import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { dayInVietnam, formatBand } from "@/lib/dates";
import { accuracyByKind, countCorrect, markParts, readingBand } from "@/lib/quiz/grade";
import { ANSWER_KEYS } from "@/lib/quiz/keys";
import { attemptTitle, findTest, FULL_MINUTES, PART_MINUTES, pickParts, READING_TESTS } from "@/lib/quiz/tests";
import { KIND_NAMES, type Answers } from "@/lib/quiz/types";
import { Bar } from "../bar";

export const metadata: Metadata = { title: "Đọc" };

type Row = { id: number; test_id: string; part: number | null; answers: Answers; minutes: number; created_at: string };

export default async function ReadingPage() {
  const { supabase } = await requireSession();
  const { data, error } = await supabase
    .from("quiz_attempts")
    .select("id, test_id, part, answers, minutes, created_at")
    .order("id", { ascending: false })
    .limit(100)
    .overrideTypes<Row[], { merge: false }>();
  if (error) throw new Error(`ReadingPage: ${error.message}`);

  const attempts = data.flatMap((row) => {
    const test = findTest(row.test_id);
    if (!test) return [];
    const marks = markParts(pickParts(test, row.part), ANSWER_KEYS[test.id], row.answers);
    return [{ ...row, test, marks, correct: countCorrect(marks), band: readingBand(marks) }];
  });
  const kinds = accuracyByKind(attempts.slice(0, 10).flatMap((attempt) => attempt.marks));

  return (
    <>
      <h1>IELTS Reading</h1>
      <div className="columns">
        {READING_TESTS.map((test) => (
          <section className="section" key={test.id}>
            <h2>{test.title}</h2>
            <ul className="rows">
              <li>
                <Link href={`/doc/lam-bai?de=${test.id}`}>Làm cả đề như thi thật</Link>
                <span className="muted">40 câu, {FULL_MINUTES} phút</span>
              </li>
              {test.parts.map((part, i) => (
                <li key={part.title}>
                  <div>
                    <Link href={`/doc/lam-bai?de=${test.id}&phan=${i + 1}`}>Bài {i + 1}: <span lang="en">{part.title}</span></Link>
                    <div className="muted">{part.topic}</div>
                  </div>
                  <span className="muted">{PART_MINUTES} phút</span>
                </li>
              ))}
            </ul>
            <p className="muted">Đề tự soạn. Mỗi hai tuần vẫn nên làm một đề chính thức trong <Link href="/thu-vien?ky-nang=reading">Thư viện</Link>.</p>
          </section>
        ))}
        {kinds.length > 0 && (
          <section className="section">
            <h2>Tỉ lệ đúng theo dạng câu, {Math.min(10, attempts.length)} lượt gần nhất</h2>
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
          </section>
        )}
      </div>
      <section className="section">
        <h2>Bài đã làm</h2>
        {attempts.length === 0 ? (
          <p className="muted">Chưa có lượt nào. Lần đầu nên làm cả đề để biết band hiện tại.</p>
        ) : (
          <ul className="rows">
            {attempts.map((attempt) => (
              <li key={attempt.id}>
                <div>
                  <Link href={`/doc/${attempt.id}`}>{attemptTitle(attempt.test, attempt.part)}</Link>
                  <div className="muted">{dayInVietnam(attempt.created_at)} · {attempt.minutes} phút</div>
                </div>
                <strong className="amount">
                  {attempt.correct}/{attempt.marks.length}
                  {attempt.band !== null && ` · band ${formatBand(attempt.band)}`}
                </strong>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
