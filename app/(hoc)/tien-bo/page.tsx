import type { Metadata } from "next";
import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { addDays, formatBand, formatDate, mondayOf, todayInVietnam } from "@/lib/dates";
import { topicStatus, type ResultRow } from "@/lib/grammar/progress";
import { byDate, currentBand, EXAMS, IELTS_KEYS, IELTS_SKILLS, SOURCES, TARGET, weeklyMinutes } from "@/lib/progress";
import { readProgress } from "@/lib/progress-data";
import { DECKS } from "@/lib/vocab/deck";
import { KindBars } from "../_quiz/kind-bars";
import { BandRuler, SKILL_PAGES } from "../band-ruler";
import { Bar } from "../bar";
import { Head } from "../head";
import { deleteScore } from "../score-actions";
import { HoursChart } from "./hours-chart";
import { ScoreChart } from "./score-chart";
import { ScoreForm } from "./score-form";

export const metadata: Metadata = { title: "Tiến bộ" };

const WEEKS = 8;
const REMEMBERED = 3; // đã qua lần ôn 7 ngày

export default async function ProgressPage() {
  const { supabase } = await requireSession();
  const today = todayInVietnam();
  const [progress, settings, log, cards, results] = await Promise.all([
    readProgress(supabase),
    supabase.from("settings").select("hours_per_week").maybeSingle(),
    supabase.from("study_log").select("studied_on, minutes").gte("studied_on", addDays(mondayOf(today), -7 * (WEEKS - 1))),
    supabase.from("vocab_cards").select("card_id, box").limit(5000).overrideTypes<{ card_id: string; box: number }[], { merge: false }>(),
    supabase.from("practice_results").select("kind, item_id, correct, total, detail, created_at")
      .in("kind", ["grammar", "placement"]).order("id", { ascending: false }).limit(1000).overrideTypes<ResultRow[], { merge: false }>(),
  ]);
  const error = settings.error ?? log.error ?? cards.error ?? results.error;
  if (error) throw new Error(`ProgressPage: ${error.message}`);

  const points = byDate(progress.points);
  const goal = Number(settings.data?.hours_per_week ?? 8.5) * 60;
  const section = (name: "nghe" | "doc") => progress.attempts.filter((attempt) => attempt.test.section === name);
  const learnt = (["en", "fr"] as const).flatMap((lang) => {
    const ids = new Set(DECKS[lang].flatMap((topic) => topic.cards.map((card) => card.id)));
    const passed = [...topicStatus(results.data!, lang).values()];
    const name = lang === "en" ? "tiếng Anh" : "tiếng Pháp";
    return [
      { name: `Thẻ ${name} đã nhớ`, value: cards.data!.filter((card) => ids.has(card.card_id) && card.box >= REMEMBERED).length, max: ids.size },
      { name: `Ngữ pháp ${name} đã đạt`, value: passed.filter((topic) => topic.state === "passed").length, max: passed.length },
    ];
  });

  const gaps = IELTS_KEYS.map((skill) => ({ skill, band: currentBand(points, skill) })).filter((row) => row.band !== null)
    .map(({ skill, band }) => ({ skill, gap: TARGET - band! })).sort((a, b) => b.gap - a.gap);
  const gapLine = gaps.length > 0 && gaps[0].gap > 0
    ? `Xa đích nhất là ${IELTS_SKILLS[gaps[0].skill]}, còn ${formatBand(gaps[0].gap)} band. Mỗi thanh là trung bình ba điểm mới nhất.` : `Mọi kỹ năng có điểm đều đã tới band ${formatBand(TARGET)}.`;

  return (
    <>
      <Head title="Tiến bộ" lead={points.length === 0 ? <Link href="/dau-vao">Làm test đầu vào để có điểm đầu tiên</Link> : gapLine}
        below={<BandRuler target={TARGET} rows={IELTS_KEYS.map((skill) => ({ label: IELTS_SKILLS[skill], href: SKILL_PAGES[skill], band: currentBand(points, skill) }))} />} />
      <section className="section sheet">
        <h2>Band theo thời gian</h2>
        <div className="charts">
          {IELTS_KEYS.map((skill) => (
            <ScoreChart key={skill} title={IELTS_SKILLS[skill]} target={TARGET} points={points.filter((point) => point.skill === skill)} />
          ))}
        </div>
        <ul className="legend muted">
          <li><i className="key round own" />đề thử bên ngoài, thi thật</li>
          <li><i className="key round hollow own" />web ước lượng, tự chấm</li>
          <li><i className="key dashed" />mục tiêu {formatBand(TARGET)}</li>
        </ul>
        {points.length > 0 && (
          <details>
            <summary>Xem dạng bảng</summary>
            <div className="scroll">
              <table>
                <thead><tr><th scope="col">Ngày</th><th scope="col">Kỹ năng</th><th scope="col">Band</th><th scope="col">Nguồn</th></tr></thead>
                <tbody>
                  {points.toReversed().map((point, i) => (
                    <tr key={i}><th scope="row">{formatDate(point.date)}</th><td>{IELTS_SKILLS[point.skill]}</td><td>{formatBand(point.band)}</td><td>{SOURCES[point.source]}</td></tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        )}
      </section>
      <div className="columns">
        <section className="section sheet">
          <h2>Giờ học mỗi tuần</h2>
          <HoursChart weeks={weeklyMinutes(log.data!, today, WEEKS)} goal={goal} />
        </section>
        <section className="section sheet">
          <h2>Đã nhớ và đã đạt</h2>
          <dl className="bars">
            {learnt.map(({ name, value, max }) => (
              <div key={name}><dt>{name}</dt><dd><Bar value={value} max={max} label={name} /><span>{value}/{max}</span></dd></div>
            ))}
          </dl>
          <p className="muted">Thẻ tính là đã nhớ khi ôn đúng ba lần liền, tức là qua lần ôn sau 7 ngày.</p>
        </section>
        <KindBars attempts={section("nghe")} title="Nghe, dạng câu yếu nhất ở trên" />
        <KindBars attempts={section("doc")} title="Đọc, dạng câu yếu nhất ở trên" />
      </div>
      <div className="stack">
        <section className="section sheet">
          <h2>Điểm từ đề bên ngoài</h2>
          <details className="section-details" open={progress.external.length === 0}>
            <summary>Thêm điểm</summary>
            <ScoreForm today={today} />
          </details>
          {progress.external.length === 0 ? <p className="muted">Chưa có. Cứ hai tuần nên làm một đề chính thức rồi nhập điểm vào đây.</p> : (
            <ul className="log">
              {progress.external.map((row) => (
                <li key={row.id}>
                  <div>
                    {EXAMS[row.exam]}, {SOURCES[row.kind]}
                    <div className="muted">
                      {formatDate(row.taken_on)} · {IELTS_KEYS.filter((skill) => row[skill] !== null)
                        .map((skill) => `${IELTS_SKILLS[skill]} ${formatBand(row[skill]!)}`).join(", ")}
                      {row.note && ` · ${row.note}`}
                    </div>
                  </div>
                  <form action={deleteScore}>
                    <input type="hidden" name="id" value={row.id} />
                    <button className="link-button" aria-label={`Xóa điểm ${EXAMS[row.exam]} ngày ${formatDate(row.taken_on)}`}>Xóa</button>
                  </form>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
