import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { dayInVietnam, formatBand } from "@/lib/dates";
import { ATTEMPT, droppedItem, readDropped, scoreAttempt, type AttemptRow } from "@/lib/quiz/attempts";
import { TARGET } from "@/lib/progress";
import { correctFor, markEvidence } from "@/lib/quiz/grade";
import { answerKey, audioOf, scriptOf } from "@/lib/quiz/keys";
import { answerText, questionText, rangeOf } from "@/lib/quiz/review";
import { Head } from "../head";
import { attemptTitle, partName, pickParts, quizUrl, type Quiz } from "@/lib/quiz/tests";
import { KIND_NAMES, numbersOf, partNumbers } from "@/lib/quiz/types";
import { DeleteQuiz } from "./delete-quiz";
import { DropButton } from "./drop-button";
import { MapFigure } from "./figure";
import { MissedOnly } from "./missed-only";
import { SECTION_NAMES } from "./names";
import { ListenArea } from "./listen-area";
import { PassageHeading } from "./passage";
import { clipOf, Transcript } from "./transcript";

function Frame({ src, children }: { src: string | null; children: React.ReactNode }) {
  const columns = <section className="workspace review">{children}</section>;
  return src ? <ListenArea src={src}>{columns}</ListenArea> : columns;
}

export async function ResultPage({ section, params }: { section: Quiz["section"]; params: Promise<{ id: string }> }) {
  const { supabase } = await requireSession();
  const [{ data: row }, dropped] = await Promise.all([
    supabase.from("quiz_attempts").select(ATTEMPT).eq("id", Number((await params).id) || 0).maybeSingle<AttemptRow>(),
    readDropped(supabase),
  ]);
  const attempt = row && scoreAttempt(row, dropped);
  if (!attempt || attempt.test.section !== section) notFound();

  const { test, correct, marks, band, points } = attempt;
  const { lang } = test;
  const key = answerKey(test.id);
  const parts = pickParts(test, attempt.part);
  const byNumber = new Map(marks.map((mark) => [mark.n, mark]));
  const missed = marks.filter((mark) => !mark.correct);
  const removed = parts.flatMap(partNumbers).length - marks.length;
  const need = test.section === "delf" ? null : correctFor(test.section, TARGET, marks.length);
  const audio = test.audio ? { script: scriptOf(test.id), timing: audioOf(test.id) } : null;

  return (
    <>
      <Head
        title={attemptTitle(test, attempt.part)} back={{ href: test.level ? `/${section}?cap=${test.level}` : `/${section}`, label: SECTION_NAMES[section] }}
        lead={<>
          {dayInVietnam(attempt.created_at)}, {attempt.minutes} phút.{" "}
          {band !== null ? "Band ước lượng, mốc quy đổi thật thay đổi theo từng đề."
            : points !== null ? "Điểm ước lượng. Cả kỳ thi cần 50/100 và không phần nào dưới 5."
            : test.section === "delf" ? "Chỉ quy ra điểm khi làm cả đề." : "Chỉ quy ra band khi làm cả đề."}
          {need !== null && (correct >= need ? ` Đã đạt nhịp ${formatBand(TARGET)} (${need} câu).` : ` Đích ${formatBand(TARGET)} cần đúng ${need} câu, còn thiếu ${need - correct}.`)}
          {removed > 0 && ` Đã bỏ ${removed} câu khỏi điểm.`}
        </>}
      >
        <dl className="figures">
          <div><dt>câu đúng</dt><dd className="score">{correct}/{marks.length}</dd></div>
          {band !== null && <div className="goal"><dt>band</dt><dd className="score">{formatBand(band)}</dd></div>}
          {points !== null && <div className="goal"><dt>điểm trên 25</dt><dd className="score">{formatBand(points)}</dd></div>}
        </dl>
      </Head>

      <section className="section">
        <div className="sheet-head">
          <h2>{missed.length > 0 ? `${missed.length} câu cần xem lại` : "Đúng hết"}</h2>
          <Link className="button quiet" href={quizUrl(test, attempt.part, test.audio)}>{audio ? "Nghe lại, có tua" : "Làm lại"}</Link>
        </div>
        <p className="answer-strip number-links">
          {marks.map(({ n, correct: ok }) => <a key={n} href={`#cau-${n}`} className={ok ? undefined : "miss"} aria-label={`Câu ${n}, ${ok ? "đúng" : "sai"}`}>{n}</a>)}
        </p>
        {missed.length > 0 && (
          <>
            <p className="muted">
              {audio ? "Nghe lại chỗ được tô và thử trả lời lại, rồi mới mở đáp án."
                : "Đọc lại chỗ được tô trong bài và thử trả lời lại, rồi mới mở đáp án."}
            </p>
            <MissedOnly right={correct} />
          </>
        )}
      </section>

      {parts.map((part, i) => {
        const index = attempt.part === null ? i : attempt.part - 1;
        const heading = <PassageHeading part={part} label={`${partName(test)} ${index + 1}`} lang={lang} />;
        const sound = audio && { lines: audio.script.parts[index].lines, pieces: audio.timing.parts[index].pieces };
        const src = `/audio/${test.id}-${index + 1}.mp3`;
        return (
          <Frame key={part.title} src={sound ? src : null}>
            {sound ? (
              <Transcript part={sound} numbers={partNumbers(part)} answers={key} right={new Set(marks.filter((mark) => mark.correct).map((mark) => mark.n))} lang={lang} heading={heading} />
            ) : (
              <article className="passage" tabIndex={0} aria-label={`Bài đọc ${part.title}`}>
                {heading}
                {part.paragraphs.map(({ label, text }) => (
                  <p key={text} lang={lang}>
                    {label && <b>{label} </b>}
                    {markEvidence(text, partNumbers(part), key).map((piece, j) => piece.numbers.length === 0 ? piece.text : (
                      <mark key={j} className={piece.numbers.every((n) => byNumber.get(n)?.correct) ? "ok" : undefined}>
                        {piece.first.map((n) => <a key={n} id={`dan-chung-${n}`} href={`#cau-${n}`} aria-label={`Câu ${n}`}>{n}</a>)}
                        {piece.text}
                      </mark>
                    ))}
                  </p>
                ))}
              </article>
            )}
            <div className="section">
              {part.groups.map((group) => (
                <section key={rangeOf(group)}>
                  <h3>Câu {rangeOf(group)}: {KIND_NAMES[group.kind]}</h3>
                  {group.kind === "map" && <MapFigure figure={group.figure} />}
                  {numbersOf(group).map((n) => {
                    const mark = byNumber.get(n);
                    const clip = sound && clipOf(sound, key[n].evidence);
                    return (
                      <details className={mark?.correct ? "card ok" : "card"} key={n} id={`cau-${n}`}>
                        <summary>
                          <b>{n}.</b> <span lang={lang}>{questionText(group, n)}</span>
                          {mark ? (
                            <span className={mark.correct ? "verdict" : "verdict error"}>
                              {mark.correct ? "Đúng" : mark.given ? "Sai" : "Bỏ trống"}
                              {mark.given && <>: <span lang={lang}>{answerText(group, n, mark.given)}</span></>}
                            </span>
                          ) : <span className="verdict">Đã bỏ khỏi điểm</span>}
                        </summary>
                        <dl className="card-body explain">
                          <div>
                            <dt>{group.kind === "multi" ? "Một trong hai đáp án" : "Đáp án"}</dt>
                            <dd lang={lang}><b>{key[n].accept.map((a) => answerText(group, n, a)).join(" / ")}</b></dd>
                          </div>
                          <div><dt>Vì sao</dt><dd>{key[n].why}</dd></div>
                          {key[n].evidence && (
                            <div>
                              <dt>Dẫn chứng</dt>
                              <dd><a href={`#dan-chung-${n}`} lang={lang}>“{key[n].evidence}”</a></dd>
                              {clip && <dd><button type="button" className="link-button" {...clip}>▶ Nghe lại đoạn này</button></dd>}
                            </div>
                          )}
                          <DropButton item={droppedItem(test.id, n)} dropped={!mark} />
                        </dl>
                      </details>
                    );
                  })}
                </section>
              ))}
            </div>
          </Frame>
        );
      })}
      <DeleteQuiz id={attempt.id} />
    </>
  );
}
