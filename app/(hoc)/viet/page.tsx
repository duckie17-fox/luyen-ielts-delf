import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { dayInVietnam, formatBand } from "@/lib/dates";
import { CRITERIA, CRITERION_KEYS, type Feedback } from "@/lib/writing/feedback";
import { CUSTOM_PROMPT, PROMPTS, TIME_LIMIT } from "@/lib/writing/prompts";
import { currentBand, TARGET } from "@/lib/progress";
import { readProgress } from "@/lib/progress-data";
import { splitTitle } from "@/lib/titles";
import { BandFigures } from "../band-figures";
import { Bar } from "../bar";
import { Head } from "../head";

type Row = {
  id: number; prompt_id: string; title: string; task: number; words: number; band: number | null;
  teacher_band: number | null; parent_id: number | null; created_at: string; criteria: Feedback["criteria"] | null;
};

const average = (list: number[]) => list.reduce((sum, value) => sum + value, 0) / list.length;

export default async function WritingPage() {
  const { supabase } = await requireSession();
  const [{ data: rows, error }, { points }] = await Promise.all([
    supabase
      .from("writing_attempts")
      .select("id, prompt_id, title, task, words, band, teacher_band, parent_id, created_at, criteria:feedback->criteria")
      .order("id", { ascending: false })
      .limit(200)
      .overrideTypes<Row[], { merge: false }>(),
    readProgress(supabase),
  ]);
  if (error) throw new Error(`WritingPage: ${error.message}`);

  const recent = rows.filter((row) => row.criteria !== null).slice(0, 5);
  const means = CRITERION_KEYS.map((key) => recent.length ? average(recent.map((r) => r.criteria![key].band)) : 0);
  const gaps = rows.filter((r) => r.band !== null && r.teacher_band !== null).map((r) => r.band! - r.teacher_band!);

  const best = new Map<string, Row>();
  for (const row of rows) if (!best.has(row.prompt_id)) best.set(row.prompt_id, row);
  const fresh = PROMPTS.filter((prompt) => !best.has(prompt.id));
  // Task 2 chiếm hai phần ba điểm nên viết hai bài Task 2 thì một bài Task 1.
  const next = fresh.find((prompt) => prompt.task === (rows.length % 3 === 2 ? 1 : 2)) ?? fresh[0];

  return (
    <>
      <Head title="IELTS Viết" lead="Đề thật: 60 phút, hai bài. Task 2 chiếm hai phần ba điểm.">
        <BandFigures band={currentBand(points, "writing")} target={TARGET} />
      </Head>
      {next && (
        <section className="section sheet next">
          <div className="sheet-head">
            <div>
              <p className="muted">Nên viết tiếp: Task {next.task}, {TIME_LIMIT[next.task]} phút</p>
              <h2>{splitTitle(next.title)[1]}</h2>
            </div>
            <Link className="button" href={`/viet/bai-moi?de=${next.id}`}>Viết bài này</Link>
          </div>
          <p className="prompt" lang="en">{next.text}</p>
        </section>
      )}
      {rows.length > 0 && (
      <div className="split">
        <section className="section sheet">
          <h2>Bài đã nộp</h2>
            <ul className="rows">
              {rows.map((row) => (
                <li key={row.id}>
                  <div>
                    <Link href={`/viet/${row.id}`}>{row.title}</Link>
                    <div className="muted">
                      Task {row.task}, {dayInVietnam(row.created_at)}, {row.words} từ
                      {row.parent_id !== null && ", viết lại"}
                      {row.teacher_band !== null && `, giáo viên chấm ${formatBand(row.teacher_band)}`}
                    </div>
                  </div>
                  {row.band === null ? <span className="state">chưa chấm</span> : <strong className="amount">{formatBand(row.band)}</strong>}
                </li>
              ))}
            </ul>
        </section>
        {recent.length > 0 && (
          <section className="section sheet">
            <h2>Bốn tiêu chí</h2>
            <dl className="bars">
              {CRITERION_KEYS.map((key, i) => (
                <div key={key}>
                  <dt>{CRITERIA[key]}</dt>
                  <dd>
                    <Bar value={means[i]} max={9} label={CRITERIA[key]} />
                    <span>{formatBand(means[i])}</span>
                  </dd>
                </div>
              ))}
            </dl>
            <p className="muted">
              Trung bình {recent.length} bài gần nhất, AI ước lượng.{" "}
              {gaps.length > 0
                ? `So với giáo viên trên ${gaps.length} bài: AI lệch trung bình ${formatBand(average(gaps.map(Math.abs)))} band.`
                : "Chưa biết AI chấm lệch bao nhiêu. Khi có giáo viên chấm, nhập điểm ở trang kết quả của bài."}
            </p>
          </section>
        )}
      </div>
      )}
      {([2, 1] as const).map((task) => (
        <section className="section sheet" key={task}>
          <div className="sheet-head">
            <h2>Đề Task {task}</h2>
            {task === 2 && <Link href={`/viet/bai-moi?de=${CUSTOM_PROMPT}`}>Dán đề khác</Link>}
          </div>
          <ul className="rows two">
            {PROMPTS.filter((prompt) => prompt.task === task).map((prompt) => {
              const [kind, topic] = splitTitle(prompt.title);
              const last = best.get(prompt.id);
              return (
                <li key={prompt.id}>
                  <div>
                    <Link href={`/viet/bai-moi?de=${prompt.id}`}>{topic}</Link>
                    <div className="muted">{kind}</div>
                  </div>
                  {last && <span className="state done">✓ {last.band === null ? "đã viết" : `band ${formatBand(last.band)}`}</span>}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </>
  );
}
