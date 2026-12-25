import type { Metadata } from "next";
import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { formatBand, formatDate } from "@/lib/dates";
import { examScores, isReady, LEVEL_INFO, verdict } from "@/lib/delf";
import { LEVELS, levelSteps, nextFrench, READY, type Level, type ReadyLevel } from "@/lib/french";
import type { ResultRow } from "@/lib/grammar/progress";
import { readMarks } from "@/lib/marks";
import { IELTS_KEYS, IELTS_SKILLS, SOURCES, type ExternalScore } from "@/lib/progress";
import { readAttempts } from "@/lib/quiz/attempts";
import { findQuiz, quizUrl } from "@/lib/quiz/tests";
import { partNumbers } from "@/lib/quiz/types";
import { DECKS, levelOf } from "@/lib/vocab/deck";
import { AttemptList } from "../_quiz/attempt-list";
import { KindBars } from "../_quiz/kind-bars";
import { Bar } from "../bar";
import { Head } from "../head";

export const metadata: Metadata = { title: "Tiếng Pháp" };

const GROUPS = { lessons: "Bài học", grammar: "Ngữ pháp", shorts: "Bài nghe và đọc ngắn" } as const;

export default async function FrenchPage({ searchParams }: { searchParams: Promise<{ cap?: string }> }) {
  const { supabase } = await requireSession();
  const [attempts, marks, results, cards, external] = await Promise.all([
    readAttempts(supabase, "delf"),
    readMarks(supabase),
    supabase.from("practice_results").select("kind, item_id, correct, total, detail, created_at")
      .in("kind", ["grammar", "placement", "delf"]).order("id", { ascending: false }).limit(1000).overrideTypes<ResultRow[], { merge: false }>(),
    supabase.from("vocab_cards").select("card_id").like("card_id", "fr-%"),
    supabase.from("external_scores").select("id, exam, kind, taken_on, listening, reading, writing, speaking, note")
      .like("exam", "delf-%").order("taken_on", { ascending: false }).overrideTypes<ExternalScore[], { merge: false }>(),
  ]);
  const error = results.error ?? cards.error ?? external.error;
  if (error) throw new Error(`FrenchPage: ${error.message}`);

  const learnt = new Set(cards.data!.map((card) => card.card_id));
  const summary = (level: ReadyLevel) => {
    const steps = levelSteps(level, attempts, results.data!, marks);
    const words = DECKS.fr.filter((topic) => levelOf(topic) === level).flatMap((topic) => topic.cards);
    const known = words.filter((card) => learnt.has(card.id)).length;
    const bars = [
      ...(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).map((key) => ({
        name: GROUPS[key], done: steps[key].filter((step) => step.done).length, total: steps[key].length,
      })).filter((bar) => bar.total > 0),
      { name: "Thẻ từ đã học", done: known, total: words.length },
    ];
    return { steps, bars, percent: Math.floor((bars.reduce((sum, bar) => sum + bar.done / bar.total, 0) / bars.length) * 100) };
  };
  const all = { A1: summary("A1"), A2: summary("A2") } satisfies Record<ReadyLevel, unknown>;
  const cap = (await searchParams).cap;
  const level: Level = LEVELS.find((l) => l === cap) ?? READY.find((l) => all[l].percent < 100) ?? "A2";
  const next = nextFrench(attempts, results.data!, marks);
  const official = external.data!.filter((row) => row.exam === `delf-${level.toLowerCase()}`);

  return (
    <>
      <Head title="Tiếng Pháp tới DELF B2" lead={`${LEVEL_INFO[level].can} ${LEVEL_INFO[level].when}.`} below={
        <nav className="levels" aria-label="Cấp độ">
          {LEVELS.map((name) => (
            <Link key={name} href={`/delf?cap=${name}`} aria-current={name === level ? "true" : undefined} className={name === "B2" ? "goal" : undefined}>
              <strong>{name}</strong>
              {isReady(name) ? <><Bar value={all[name].percent} max={100} label={`Đã học ${name}`} /><span>đã học {all[name].percent}%</span></>
                : <span>{name === "B2" ? "đích" : "sau A2"}</span>}
            </Link>
          ))}
        </nav>
      } />
      {!isReady(level) ? (
        <div className="notice">
          <p>Nội dung {level} chưa có trên web, sẽ soạn khi anh gần xong A2. Trong lúc đó Thư viện có các nguồn tiếng Pháp chia theo cấp.</p>
          <Link href="/thu-vien?tieng=fr">Mở Thư viện tiếng Pháp</Link>
        </div>
      ) : (
        <Ready level={level} {...all[level]} next={next} scores={examScores(level, attempts, results.data!)} />
      )}
      {official.length > 0 && (
        <section className="section sheet">
          <h2>Điểm đã nhập</h2>
          <ul className="rows">
            {official.map((row) => (
              <li key={row.id}>
                {SOURCES[row.kind]}, {formatDate(row.taken_on)}
                <span>{IELTS_KEYS.filter((skill) => row[skill] !== null).map((skill) => `${IELTS_SKILLS[skill]} ${formatBand(row[skill]!)}`).join(", ")}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {isReady(level) && (
        <div className="columns">
          <KindBars attempts={attempts.filter((a) => a.test.level === level)} title="Dạng câu, yếu nhất ở trên" />
          <AttemptList attempts={attempts.filter((a) => a.test.level === level)} empty="Chưa có lượt nào ở cấp này." />
        </div>
      )}
    </>
  );
}

function Ready({ level, steps, bars, next, scores }: {
  level: ReadyLevel; steps: ReturnType<typeof levelSteps>; bars: { name: string; done: number; total: number }[];
  next: ReturnType<typeof nextFrench>; scores: ReturnType<typeof examScores>;
}) {
  const id = level.toLowerCase();
  const co = findQuiz(`${id}-co`)!, ce = findQuiz(`${id}-ce`)!;
  const result = verdict(scores);
  const words = bars.at(-1)!;
  const exam = [quizUrl(co, null), quizUrl(ce, null), `/delf/bai-tap?cap=${level}&phan=viet`, `/delf/bai-tap?cap=${level}&phan=noi`];
  return (
    <>
      <section className="section sheet next">
        <div className="sheet-head">
          <div>
            <p className="muted">Học tiếp, khoảng {next.minutes} phút</p>
            <h2>{next.title.replace("Tiếng Pháp: ", "")}</h2>
          </div>
          <Link className="button" href={next.href}>Vào học</Link>
        </div>
      </section>
      {(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).filter((key) => steps[key].length > 0).map((key) => {
        const left = steps[key].filter((step) => !step.done);
        return (
          <section className="section sheet" key={key}>
            <div className="sheet-head">
              <h2>{GROUPS[key]}</h2>
              <span className={left.length === 0 ? "state done" : "state"}>{steps[key].length - left.length}/{steps[key].length} bài</span>
            </div>
            <ul className="rows two">
              {steps[key].map((step) => (
                <li key={step.href}>
                  <Link href={step.href}>{step.title}</Link>
                  <span className={step.done ? "state done" : step.href === next.href ? "state next" : "state"}>{step.done ? "✓ xong" : `${step.minutes} phút`}</span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      <div className="split">
        <section className="section sheet">
          <h2>Đề DELF {level}</h2>
          <ul className="rows">
            {scores.map(({ part, points }, i) => (
              <li key={part}>
                <div>
                  <Link href={exam[i]}>{part}</Link>
                  <div className="muted">{i < 2 ? `${countOf(i === 0 ? co : ce)} câu, chấm ngay` : "tự chấm theo bài mẫu"}</div>
                </div>
                {points !== null && <strong className="amount">{formatBand(points)}/25</strong>}
              </li>
            ))}
          </ul>
          <p className="muted">
            {result ? `Tổng khoảng ${formatBand(result.total)}/100, ${result.passed ? "đủ điểm đỗ" : "chưa đủ điểm đỗ"}. ` : ""}
            Đỗ khi được từ 50/100 và không phần nào dưới 5.
          </p>
        </section>
        <section className="section sheet">
          <div className="sheet-head"><h2>Thẻ từ {level}</h2><span className="state">{words.done}/{words.total}</span></div>
          <Bar value={words.done} max={words.total} label="Thẻ từ đã học" />
          <p><Link href="/tu-vung?tieng=fr">Học thẻ từ hôm nay</Link></p>
        </section>
      </div>
    </>
  );
}

const countOf = (test: NonNullable<ReturnType<typeof findQuiz>>) => test.parts.flatMap(partNumbers).length;
