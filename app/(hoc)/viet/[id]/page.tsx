import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { hasClaudeKey } from "@/lib/claude";
import { dayInVietnam, formatBand } from "@/lib/dates";
import { gradingMessage } from "@/lib/writing/chat";
import { CHAT_MODEL, readForGrading } from "@/lib/writing/grade";
import { CRITERIA, CRITERION_KEYS, isGrading, type Feedback } from "@/lib/writing/feedback";
import type { Figure as FigureData } from "@/lib/writing/prompts";
import { locate } from "@/lib/writing/text";
import { splitTitle } from "@/lib/titles";
import { Bar } from "../../bar";
import { Head } from "../../head";
import { ErrorCard, type ErrorView } from "../../error-card";
import { Figure } from "../figure";
import { DeleteButton, TeacherBandForm } from "./forms";
import { ChatGrader } from "./chat-grader";
import { Grader } from "./grader";

export const maxDuration = 300; // chấm bài chạy trong server action của trang này

type Attempt = {
  id: number; parent_id: number | null; task: number; title: string; prompt: string; figure: FigureData | null;
  essay: string; words: number; minutes: number; grading_started_at: string | null; feedback: Feedback | null;
  band: number | null; teacher_band: number | null; model: string | null; created_at: string;
};
type Parent = Pick<Attempt, "id" | "band" | "feedback">;

/** Bài viết với chỗ sai được gạch, bấm vào thì nhảy tới thẻ lỗi. */
function MarkedEssay({ essay, quotes }: { essay: string; quotes: string[] }) {
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  quotes
    .map((quote, index) => ({ index, place: locate(essay, quote) }))
    .sort((a, b) => (a.place?.start ?? 0) - (b.place?.start ?? 0))
    .forEach(({ index, place }) => {
      if (!place || place.start < cursor) return; // hai lỗi chồng nhau thì chỉ gạch lỗi đầu
      parts.push(essay.slice(cursor, place.start));
      parts.push(
        <a key={index} href={`#loi-${index + 1}`} className="wrong">
          {place.quote}<sup>{index + 1}</sup>
        </a>,
      );
      cursor = place.end;
    });
  parts.push(essay.slice(cursor));
  return <p className="essay-text" lang="en">{parts}</p>;
}

function Comparison({ now, before, band }: { now: Feedback; before: Parent; band: number }) {
  if (!before.feedback || before.band === null) return null;
  const old = before.feedback;
  return (
    <section className="section">
      <h2>So với <Link href={`/viet/${before.id}`}>lần viết trước</Link></h2>
      <div className="scroll">
        <table>
          <thead><tr><th scope="col">Tiêu chí</th><th scope="col">Lần trước</th><th scope="col">Lần này</th></tr></thead>
          <tbody>
            {CRITERION_KEYS.map((key) => (
              <tr key={key}>
                <th scope="row">{CRITERIA[key]}</th><td>{old.criteria[key].band}</td><td>{now.criteria[key].band}</td>
              </tr>
            ))}
            <tr><th scope="row">Cả bài</th><td>{formatBand(before.band)}</td><td>{formatBand(band)}</td></tr>
          </tbody>
        </table>
      </div>
      {old.errors.length > 0 && (
        <p>
          Không còn lặp lại {old.errors.length - now.repeated.length}/{old.errors.length} lỗi của lần trước.
          {now.repeated.length > 0 && (
            <> Còn lặp: <span lang="en">{now.repeated.map((n) => old.errors[n - 1]?.quote).filter(Boolean).join("; ")}</span>.</>
          )}
        </p>
      )}
    </section>
  );
}

function Result({ attempt, feedback, band, parent }: {
  attempt: Attempt; feedback: Feedback; band: number; parent: Parent | null;
}) {
  const errors: ErrorView[] = feedback.errors.map(({ quote, fix, category, severity, ...detail }) => ({
    quote, fix, category, severity, detail,
  }));
  const { grammar, upgrade, vocabulary, sentences } = feedback;
  return (
    <>
      <div className="columns">
        <section className="section sheet">
          <h2>Nhận xét chung</h2>
          <p>{feedback.summary}</p>
          <p className="muted">{attempt.model === CHAT_MODEL ? "Chấm qua ứng dụng chat" : "AI chấm"}, band là ước lượng và có thể lệch so với giám khảo.</p>
        </section>
        <section className="section sheet">
          <h2>Ba việc nên sửa trước</h2>
          <ol className="steps">{feedback.priorities.map((item) => <li key={item}>{item}</li>)}</ol>
          <div><Link className="button" href={`/viet/bai-moi?viet-lai=${attempt.id}`}>Viết lại bài này</Link></div>
        </section>
      </div>

      {parent && <Comparison now={feedback} before={parent} band={band} />}

      <div className="workspace">
        <section className="section">
          <h2>Bài viết</h2>
          <MarkedEssay essay={attempt.essay} quotes={errors.map((error) => error.quote)} />
        </section>
        <section className="section sheet">
          <h2>{errors.length ? `${errors.length} lỗi nên sửa` : "Không thấy lỗi đáng kể"}</h2>
          {errors.length > 0 && <p className="muted">Thử tự sửa trước, rồi mở từng thẻ xem đáp án. Các lỗi này đã vào Sổ lỗi.</p>}
          <div>
            {errors.map((error, i) => (
              <ErrorCard key={i} error={error} label={`${i + 1}.`} anchor={`loi-${i + 1}`} />
            ))}
          </div>
        </section>
      </div>

      {sentences.length > 0 && (
        <details className="section-details">
          <summary>Sửa từng câu ({sentences.length})</summary>
          {sentences.map((s) => (
            <dl className="explain" key={s.original}>
              <div><dt>Câu gốc</dt><dd lang="en">{s.original}</dd></div>
              <div><dt>Sửa đúng</dt><dd lang="en">{s.corrected}</dd></div>
              {s.better && <div><dt>Hay hơn, tùy chọn</dt><dd lang="en">{s.better}</dd></div>}
            </dl>
          ))}
        </details>
      )}

      {vocabulary.length > 0 && (
        <details className="section-details">
          <summary>Từ vựng ({vocabulary.length})</summary>
          {vocabulary.map((card) => (
            <dl className="explain" key={card.used}>
              <div><dt>Đang dùng</dt><dd lang="en">{card.used}</dd></div>
              <div>
                <dt>Có thể đổi</dt>
                <dd>{card.alternatives.map((a) => <p key={a.text}><strong lang="en">{a.text}</strong>: {a.nuance}</p>)}</dd>
              </div>
              {card.collocations.length > 0 && <div><dt>Hay đi cùng</dt><dd lang="en">{card.collocations.join(" · ")}</dd></div>}
              <div><dt>Khi nào không dùng</dt><dd>{card.avoid_when}</dd></div>
            </dl>
          ))}
        </details>
      )}

      <details className="section-details">
        <summary>Ngữ pháp</summary>
        <dl className="explain">
          {grammar.stable.length > 0 && <div><dt>Dùng đúng ổn định</dt><dd>{grammar.stable.map((g) => <p key={g}>{g}</p>)}</dd></div>}
          {grammar.missing.length > 0 && <div><dt>Còn thiếu để lên band</dt><dd>{grammar.missing.map((g) => <p key={g}>{g}</p>)}</dd></div>}
          {grammar.rewrite && (
            <>
              <div><dt>Câu của anh</dt><dd lang="en">{grammar.rewrite.original}</dd></div>
              <div><dt>Viết lại</dt><dd><p lang="en">{grammar.rewrite.rewritten}</p><p className="muted">{grammar.rewrite.structure}</p></dd></div>
            </>
          )}
        </dl>
      </details>

      {upgrade && (
        <details className="section-details">
          <summary>Đoạn yếu nhất, viết lại cao hơn khoảng một band</summary>
          <dl className="explain">
            <div><dt>Đoạn của anh</dt><dd lang="en">{upgrade.before}</dd></div>
            <div><dt>Viết lại</dt><dd lang="en">{upgrade.after}</dd></div>
            <div><dt>Đã đổi gì</dt><dd>{upgrade.why}</dd></div>
            {upgrade.added && <div><dt>Ý được thêm vào</dt><dd>{upgrade.added}</dd></div>}
          </dl>
        </details>
      )}

      <section className="section sheet">
        <h2>Bốn tiêu chí</h2>
        <div className="columns">
          {CRITERION_KEYS.map((key) => (
            <div className="criterion" key={key}>
              <h3>{CRITERIA[key]} <span>{feedback.criteria[key].band}</span></h3>
              <Bar value={feedback.criteria[key].band} max={9} label={CRITERIA[key]} />
              <p>{feedback.criteria[key].why}</p>
              <p><b>Để lên band:</b> {feedback.criteria[key].next}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

export default async function AttemptPage({ params, searchParams }: {
  params: Promise<{ id: string }>; searchParams: Promise<{ cham?: string }>;
}) {
  const { supabase } = await requireSession();
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id)) notFound();
  const { data: attempt, error } = await supabase
    .from("writing_attempts")
    .select("id, parent_id, task, title, prompt, figure, essay, words, minutes, grading_started_at, feedback, band, teacher_band, model, created_at")
    .eq("id", id)
    .maybeSingle<Attempt>();
  if (error) throw new Error(`AttemptPage: ${error.message}`);
  if (!attempt) notFound();

  let message = "";
  if (!attempt.feedback) {
    const { attempt: essay, previous } = await readForGrading(supabase, id);
    message = gradingMessage(id, essay, previous);
  }
  let parent: Parent | null = null;
  if (attempt.parent_id !== null && attempt.feedback) {
    const { data } = await supabase
      .from("writing_attempts").select("id, band, feedback").eq("id", attempt.parent_id).maybeSingle<Parent>();
    parent = data;
  }

  return (
    <>
      <Head title={splitTitle(attempt.title)[1]} back={{ href: "/viet", label: "IELTS Viết" }}
        lead={`Task ${attempt.task}, ${dayInVietnam(attempt.created_at)}, ${attempt.words} từ${attempt.minutes > 0 ? `, ${attempt.minutes} phút` : ""}`}>
        {attempt.band !== null && <dl className="figures"><div className="goal"><dt>band ước lượng</dt><dd className="score">{formatBand(attempt.band)}</dd></div></dl>}
      </Head>
      {attempt.feedback && attempt.band !== null ? (
        <Result attempt={attempt} feedback={attempt.feedback} band={attempt.band} parent={parent} />
      ) : (
        <>
          {hasClaudeKey() ? (
            <>
              <Grader id={attempt.id} autoStart={(await searchParams).cham === "1"} busy={isGrading(attempt.grading_started_at)} />
              <details className="section-details">
                <summary>Nhờ Gemini hoặc Claude chấm, không tốn tiền API</summary>
                <ChatGrader id={attempt.id} message={message} />
              </details>
            </>
          ) : (
            <section className="section stage">
              <h2>Bài đã lưu, giờ nhờ Gemini hoặc Claude chấm</h2>
              <ChatGrader id={attempt.id} message={message} />
            </section>
          )}
          <section className="section">
            <h2>Bài viết</h2>
            <p className="essay-text" lang="en">{attempt.essay}</p>
          </section>
        </>
      )}
      <details className="section-details">
        <summary>Xem lại đề</summary>
        <p className="prompt" lang="en">{attempt.prompt}</p>
        {attempt.figure && <Figure data={attempt.figure} />}
      </details>
      <section className="section sheet">
        <h2>Điểm giáo viên chấm</h2>
        <TeacherBandForm id={attempt.id} band={attempt.teacher_band} />
      </section>
      <DeleteButton id={attempt.id} />
    </>
  );
}
