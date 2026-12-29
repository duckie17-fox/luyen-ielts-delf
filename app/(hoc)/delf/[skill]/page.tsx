import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { dayInVietnam, formatBand } from "@/lib/dates";
import { DELF_TASKS, examScores, selfItem, type PartScore } from "@/lib/delf";
import { levelSteps, READY } from "@/lib/french";
import type { ResultRow } from "@/lib/grammar/progress";
import { readMarks } from "@/lib/marks";
import { readAttempts } from "@/lib/quiz/attempts";
import { findQuiz, quizUrl, resultUrl } from "@/lib/quiz/tests";
import { partNumbers } from "@/lib/quiz/types";
import { AttemptList } from "../../_quiz/attempt-list";
import { KindBars } from "../../_quiz/kind-bars";
import { Head } from "../../head";

const SKILLS = {
  nghe: { name: "Nghe", lead: "Nghe thông báo, tin nhắn, bản tin và hội thoại. Bài ngắn để luyện, đề DELF để đo.", library: "listening" },
  doc: { name: "Đọc", lead: "Đọc tin nhắn, quảng cáo, chỉ dẫn và bài báo ngắn. Bài ngắn để luyện, đề DELF để đo.", library: "reading" },
  viet: { name: "Viết", lead: "Viết theo đề DELF, so với bài mẫu rồi tự chấm theo tiêu chí.", library: "writing" },
  noi: { name: "Nói", lead: "Giám khảo hỏi bằng giọng đọc, anh trả lời, ghi âm rồi nghe lại và tự chấm.", library: "speaking" },
} as const satisfies Record<string, { name: PartScore["part"]; lead: string; library: string }>;
type Skill = keyof typeof SKILLS;

const readSkill = async (params: Promise<{ skill: string }>): Promise<Skill> => {
  const { skill } = await params;
  if (!Object.hasOwn(SKILLS, skill)) notFound();
  return skill as Skill;
};

export async function generateMetadata({ params }: { params: Promise<{ skill: string }> }): Promise<Metadata> {
  return { title: `Tiếng Pháp: ${SKILLS[await readSkill(params)].name}` };
}

/** Một kỹ năng tiếng Pháp qua các cấp. Trang /delf xem ngược lại: một cấp, đủ mọi phần. */
export default async function FrenchSkillPage({ params }: { params: Promise<{ skill: string }> }) {
  const skill = await readSkill(params);
  const { supabase } = await requireSession();
  const [allAttempts, marks, { data: results, error }] = await Promise.all([
    readAttempts(supabase, "delf"),
    readMarks(supabase),
    supabase.from("practice_results").select("kind, item_id, correct, total, detail, created_at")
      .eq("kind", "delf").order("id", { ascending: false }).limit(200).overrideTypes<ResultRow[], { merge: false }>(),
  ]);
  if (error) throw new Error(`FrenchSkillPage: ${error.message}`);

  const { name, lead, library } = SKILLS[skill];
  const quiz = skill === "nghe" || skill === "doc";
  const attempts = allAttempts.filter((attempt) => attempt.test.audio === (skill === "nghe"));
  const next = READY.flatMap((level) => {
    const test = quiz ? findQuiz(`${level.toLowerCase()}-${skill}`)! : null;
    return test ? test.parts.map((_, i) => ({ id: test.id, part: i + 1 })) : [];
  }).find(({ id, part }) => !attempts.some((a) => a.test_id === id && (a.part === null || a.part === part)));
  const sounds = levelSteps("A1", allAttempts, [], marks).lessons.filter((lesson) => lesson.title.startsWith("Pronunciation"));

  return (
    <>
      <Head title={`Tiếng Pháp: ${name}`} lead={lead}>
        <dl className="figures">
          {READY.map((level) => {
            const points = examScores(level, allAttempts, results).find((score) => score.part === name)!.points;
            return <div key={level}><dt>đề {level}, trên 25</dt><dd>{points === null ? "–" : formatBand(points)}</dd></div>;
          })}
        </dl>
      </Head>
      <div className={quiz || skill === "noi" ? "split wide" : "stack"}>
        <div className="stack">
          {READY.map((level) => {
            const id = level.toLowerCase();
            if (skill === "viet" || skill === "noi") {
              const last = results.find((row) => row.item_id === selfItem(level, skill));
              const tasks = skill === "viet"
                ? DELF_TASKS[level].writing.map((task) => ({ title: task.title, note: `${task.minutes} phút, từ ${task.minWords} từ` }))
                : DELF_TASKS[level].speaking.map((task) => ({ title: task.title, note: `khoảng ${task.minutes} phút` }));
              return (
                <section className="section sheet" key={level}>
                  <div className="sheet-head">
                    <div>
                      <h2>Đề DELF {level}</h2>
                      <p className="muted">{last ? `Tự chấm lần gần nhất ngày ${dayInVietnam(last.created_at)}` : "Chưa làm"}</p>
                    </div>
                    <Link className={last || level !== READY[0] ? "button quiet" : "button"} href={`/delf/bai-tap?cap=${level}&phan=${skill}`}>
                      {last ? "Làm lại" : "Vào luyện"}<span className="sr"> đề {level}</span>
                    </Link>
                  </div>
                  <ul className="rows">
                    {tasks.map((task) => <li key={task.title}><span lang="fr">{task.title}</span><span className="muted">{task.note}</span></li>)}
                  </ul>
                </section>
              );
            }
            const short = findQuiz(`${id}-${skill}`)!, full = findQuiz(`${id}-${skill === "nghe" ? "co" : "ce"}`)!;
            const whole = attempts.find((a) => a.test_id === full.id && a.part === null);
            const rows = (test: typeof short) => (
              <ul className="rows">
                {test.parts.map((part, i) => {
                  const last = attempts.find((a) => a.test_id === test.id && a.part === i + 1);
                  return (
                    <li key={part.title}>
                      <div>
                        <Link href={quizUrl(test, i + 1, test.audio)} lang="fr">{part.title}</Link>
                        <div className="muted">{part.topic}</div>
                      </div>
                      {last ? <span className="state done">✓ {last.correct}/{last.marks.length}</span>
                        : next?.id === test.id && next.part === i + 1 ? <span className="state next">Luyện tiếp</span> : null}
                    </li>
                  );
                })}
              </ul>
            );
            return (
              <section className="section sheet" key={level}>
                <h2>{level}: bài ngắn</h2>
                {rows(short)}
                <div className="sheet-head">
                  <div>
                    <h2>{level}: đề DELF</h2>
                    <p className="muted">
                      {whole ? <>Cả đề: <Link href={resultUrl(full, whole.id)}>{whole.correct}/{whole.marks.length}, {formatBand(whole.points!)}/25 điểm</Link>, ngày {dayInVietnam(whole.created_at)}</>
                        : `${full.parts.flatMap(partNumbers).length} câu, khoảng ${full.minutes.full} phút`}
                    </p>
                  </div>
                  <Link className="button quiet" href={quizUrl(full, null)}>{whole ? "Thi lại cả đề" : "Thi cả đề"}<span className="sr"> {level}</span></Link>
                </div>
                {rows(full)}
              </section>
            );
          })}
          <p className="note-line">
            Bài B1 và B2 sẽ thêm khi anh gần xong A2. Muốn luyện thêm thì xem <Link href={`/thu-vien?tieng=fr&ky-nang=${library}`}>Thư viện tiếng Pháp</Link>.
          </p>
        </div>
        {quiz && (
          <aside className="stack">
            {skill === "nghe" && (
              <section className="section sheet">
                <h2>Nghe chép chính tả</h2>
                <p>Làm xong phần nào thì chép lại từng câu của phần đó. Rất hợp để quen nối âm và chữ câm.</p>
                <div><Link className="button quiet" href="/delf/nghe/chep">Vào nghe chép</Link></div>
              </section>
            )}
            <KindBars attempts={attempts} title="Dạng câu, yếu nhất ở trên" />
            <AttemptList attempts={attempts.slice(0, 8)} empty="Chưa có lượt nào. Bắt đầu từ bài ngắn A1 đầu tiên." />
          </aside>
        )}
        {skill === "noi" && (
          <aside className="section sheet">
            <h2>Phát âm</h2>
            <p className="muted">Học năm bài này trước khi luyện nói.</p>
            <ul className="rows">
              {sounds.map((lesson) => (
                <li key={lesson.href}>
                  <Link href={lesson.href}>{lesson.title}</Link>
                  <span className={lesson.done ? "state done" : "state"}>{lesson.done ? "✓ xong" : `${lesson.minutes} phút`}</span>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </>
  );
}
