import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { dayInVietnam, formatBand } from "@/lib/dates";
import { countCorrect, markEvidence, markParts, readingBand } from "@/lib/quiz/grade";
import { ANSWER_KEYS } from "@/lib/quiz/keys";
import { answerText, questionText, rangeOf } from "@/lib/quiz/review";
import { attemptTitle, findTest, pickParts } from "@/lib/quiz/tests";
import { KIND_NAMES, numbersOf, partNumbers, type Answers } from "@/lib/quiz/types";
import { PassageHeading } from "../passage";
import { DeleteQuiz } from "./delete-quiz";

export const metadata: Metadata = { title: "Kết quả bài đọc" };

type Row = { id: number; test_id: string; part: number | null; answers: Answers; minutes: number; created_at: string };

export default async function ReadingResultPage({ params }: { params: Promise<{ id: string }> }) {
  const { supabase } = await requireSession();
  const { data: row } = await supabase
    .from("quiz_attempts")
    .select("id, test_id, part, answers, minutes, created_at")
    .eq("id", Number((await params).id) || 0)
    .maybeSingle<Row>();
  const test = row && findTest(row.test_id);
  if (!row || !test) notFound();

  const key = ANSWER_KEYS[test.id];
  const parts = pickParts(test, row.part);
  const marks = markParts(parts, key, row.answers);
  const byNumber = new Map(marks.map((mark) => [mark.n, mark]));
  const correct = countCorrect(marks);
  const band = readingBand(marks);
  const missed = marks.filter((mark) => !mark.correct);

  return (
    <>
      <div>
        <h1>{attemptTitle(test, row.part)}</h1>
        <p className="muted">{dayInVietnam(row.created_at)} · {row.minutes} phút</p>
      </div>
      <div className="columns">
        <section className="section">
          <h2>Số câu đúng</h2>
          <p className="score">{correct}/{marks.length}</p>
          <p className="muted">
            {band !== null
              ? `Band ước lượng ${formatBand(band)}. Mốc quy đổi thật thay đổi theo từng đề.`
              : "Chỉ quy ra band khi làm cả đề 40 câu."}
          </p>
        </section>
        <section className="section">
          <h2>{missed.length > 0 ? "Câu cần xem lại" : "Đúng hết"}</h2>
          {missed.length > 0 && (
            <>
              <p className="number-links">{missed.map(({ n }) => <a key={n} href={`#cau-${n}`}>{n}</a>)}</p>
              <p className="muted">Đọc lại chỗ được tô trong bài và thử trả lời lại, rồi mới mở đáp án.</p>
            </>
          )}
          <Link className="button quiet" href={`/doc/lam-bai?de=${test.id}${row.part ? `&phan=${row.part}` : ""}`}>Làm lại</Link>
        </section>
      </div>

      {parts.map((part, i) => (
        <section className="workspace" key={part.title}>
          <article className="passage">
            <PassageHeading part={part} number={row.part ?? i + 1} />
            {part.paragraphs.map(({ label, text }) => (
              <p key={text} lang="en">
                {label && <b>{label} </b>}
                {markEvidence(text, partNumbers(part), key).map((piece, index) => piece.numbers.length === 0 ? piece.text : (
                  <mark key={index}>
                    {piece.first.map((n) => <a key={n} id={`dan-chung-${n}`} href={`#cau-${n}`} aria-label={`Câu ${n}`}>{n}</a>)}
                    {piece.text}
                  </mark>
                ))}
              </p>
            ))}
          </article>
          <div className="section">
            {part.groups.map((group) => (
              <section key={rangeOf(group)}>
                <h3>Câu {rangeOf(group)}: {KIND_NAMES[group.kind]}</h3>
                {numbersOf(group).map((n) => {
                  const mark = byNumber.get(n)!;
                  return (
                    <details className="card" key={n} id={`cau-${n}`}>
                      <summary>
                        <b>{n}.</b> <span lang="en">{questionText(group, n)}</span>
                        <span className={mark.correct ? "verdict" : "verdict error"}>
                          {mark.correct ? "Đúng" : mark.given ? "Sai" : "Bỏ trống"}
                          {mark.given && <>: <span lang="en">{answerText(group, n, mark.given)}</span></>}
                        </span>
                      </summary>
                      <dl className="card-body explain">
                        <div>
                          <dt>{group.kind === "multi" ? "Một trong hai đáp án" : "Đáp án"}</dt>
                          <dd lang="en"><b>{key[n].accept.map((a) => answerText(group, n, a)).join(" / ")}</b></dd>
                        </div>
                        <div><dt>Vì sao</dt><dd>{key[n].why}</dd></div>
                        {key[n].evidence && (
                          <div>
                            <dt>Dẫn chứng</dt>
                            <dd><a href={`#dan-chung-${n}`} lang="en">“{key[n].evidence}”</a></dd>
                          </div>
                        )}
                      </dl>
                    </details>
                  );
                })}
              </section>
            ))}
          </div>
        </section>
      ))}
      <DeleteQuiz id={row.id} />
    </>
  );
}
