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
      <h1>Tiếng Pháp, đích DELF B2</h1>
      <nav className="levels" aria-label="Cấp độ">
        {LEVELS.map((name) => (
          <Link key={name} href={`/delf?cap=${name}`} aria-current={name === level ? "true" : undefined}>
            <strong>{name}</strong>
            <span className="muted">{isReady(name) ? `${all[name].percent}%` : "soạn sau"}</span>
          </Link>
        ))}
      </nav>
      <p>{LEVEL_INFO[level].can} <span className="muted">{LEVEL_INFO[level].when}.</span></p>
      {!isReady(level) ? (
        <div className="notice">
          <p>Nội dung {level} chưa có trên web, sẽ soạn khi anh gần xong A2. Trong lúc đó Thư viện có các nguồn tiếng Pháp chia theo cấp.</p>
          <Link href="/thu-vien?tieng=fr">Mở Thư viện tiếng Pháp</Link>
        </div>
      ) : (
        <Ready level={level} {...all[level]} next={next} scores={examScores(level, attempts, results.data!)} />
      )}
      {official.length > 0 && (
        <section className="section">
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
          <KindBars attempts={attempts.filter((a) => a.test.level === level)} title="Tỉ lệ đúng theo dạng câu" />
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
  const exam = [quizUrl(co, null), quizUrl(ce, null), `/delf/bai-tap?cap=${level}&phan=viet`, `/delf/bai-tap?cap=${level}&phan=noi`];
  return (
    <>
      <div className="notice"><Link href={next.href}>Học tiếp: {next.title.replace("Tiếng Pháp: ", "")}</Link></div>
      <div className="columns">
        <section className="section">
          <h2>Đã đi được bao xa</h2>
          <dl className="bars wide">
            {bars.map(({ name, done, total }) => (
              <div key={name}><dt>{name}</dt><dd><Bar value={done} max={total} label={name} /><span>{done}/{total}</span></dd></div>
            ))}
          </dl>
          <p><Link href="/tu-vung?tieng=fr">Học thẻ từ hôm nay</Link></p>
        </section>
        <section className="section">
          <h2>Đề DELF {level} đủ bốn phần</h2>
          <ul className="rows">
            {scores.map(({ part, points }, i) => (
              <li key={part}>
                <div>
                  <Link href={exam[i]}>{part}</Link>
                  <div className="muted">{i < 2 ? `${countOf(i === 0 ? co : ce)} câu, web chấm` : "có bài mẫu, tự chấm"}</div>
                </div>
                <strong className="amount">{points === null ? "chưa làm" : `${formatBand(points)}/25`}</strong>
              </li>
            ))}
          </ul>
          <p className="muted">
            {result ? `Tổng khoảng ${formatBand(result.total)}/100, ${result.passed ? "đủ điểm đỗ" : "chưa đủ điểm đỗ"}. ` : ""}
            Đỗ khi được từ 50/100 và không phần nào dưới 5.
          </p>
        </section>
        {(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).filter((key) => steps[key].length > 0).map((key) => (
          <section className="section" key={key}>
            <h2>{GROUPS[key]}</h2>
            <ul className="rows">
              {steps[key].map((step) => (
                <li key={step.href}>
                  <Link href={step.href}>{step.title}</Link>
                  <span className="muted">{step.done ? "✓ xong" : `${step.minutes} phút`}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}

const countOf = (test: NonNullable<ReturnType<typeof findQuiz>>) => test.parts.flatMap(partNumbers).length;
