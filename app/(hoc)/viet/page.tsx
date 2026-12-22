import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { dayInVietnam, formatBand } from "@/lib/dates";
import { CRITERIA, CRITERION_KEYS, type Feedback } from "@/lib/writing/feedback";
import { CUSTOM_PROMPT, PROMPTS } from "@/lib/writing/prompts";
import { Bar } from "../bar";

type Row = {
  id: number; prompt_id: string; title: string; task: number; words: number; band: number | null;
  teacher_band: number | null; parent_id: number | null; created_at: string; criteria: Feedback["criteria"] | null;
};

const average = (list: number[]) => list.reduce((sum, value) => sum + value, 0) / list.length;

export default async function WritingPage() {
  const { supabase } = await requireSession();
  const { data: rows, error } = await supabase
    .from("writing_attempts")
    .select("id, prompt_id, title, task, words, band, teacher_band, parent_id, created_at, criteria:feedback->criteria")
    .order("id", { ascending: false })
    .limit(200)
    .overrideTypes<Row[], { merge: false }>();
  if (error) throw new Error(`WritingPage: ${error.message}`);

  const done = new Set(rows.map((row) => row.prompt_id));
  const recent = rows.filter((row) => row.criteria !== null).slice(0, 5);
  const means = CRITERION_KEYS.map((key) => recent.length ? average(recent.map((r) => r.criteria![key].band)) : 0);
  const gaps = rows.filter((r) => r.band !== null && r.teacher_band !== null).map((r) => r.band! - r.teacher_band!);

  return (
    <>
      <h1>IELTS Writing</h1>
      <div className="columns">
        {([2, 1] as const).map((task) => (
          <section className="section" key={task}>
            <h2>Task {task}</h2>
            <ul className="rows">
              {PROMPTS.filter((prompt) => prompt.task === task).map((prompt) => (
                <li key={prompt.id}>
                  <Link href={`/viet/bai-moi?de=${prompt.id}`}>{prompt.title}</Link>
                  {done.has(prompt.id) && <span className="muted">đã viết</span>}
                </li>
              ))}
              {task === 2 && (
                <li><Link href={`/viet/bai-moi?de=${CUSTOM_PROMPT}`}>Dán đề khác</Link></li>
              )}
            </ul>
          </section>
        ))}
      </div>

      {recent.length > 0 && (
        <section className="section">
          <h2>Trung bình {recent.length} bài gần nhất, AI ước lượng</h2>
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
            {gaps.length > 0
              ? `So với giáo viên trên ${gaps.length} bài: AI lệch trung bình ${formatBand(average(gaps.map(Math.abs)))} band.`
              : "Chưa biết AI chấm lệch bao nhiêu. Khi có giáo viên chấm, nhập điểm ở trang kết quả của bài."}
          </p>
        </section>
      )}

      <section className="section">
        <h2>Bài đã nộp</h2>
        {rows.length === 0 ? (
          <p className="muted">Chưa có bài nào. Chọn một đề ở trên để bắt đầu.</p>
        ) : (
          <ul className="rows">
            {rows.map((row) => (
              <li key={row.id}>
                <div>
                  <Link href={`/viet/${row.id}`}>{row.title}</Link>
                  <div className="muted">
                    Task {row.task} · {dayInVietnam(row.created_at)} · {row.words} từ
                    {row.parent_id !== null && " · viết lại"}
                    {row.teacher_band !== null && ` · giáo viên ${formatBand(row.teacher_band)}`}
                  </div>
                </div>
                <strong className="amount">{row.band === null ? "chưa chấm" : formatBand(row.band)}</strong>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
