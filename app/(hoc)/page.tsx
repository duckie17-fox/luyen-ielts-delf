import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { addDays, daysBetween, formatDate, formatMinutes, mondayOf, todayInVietnam } from "@/lib/dates";
import { isTet, planToday } from "@/lib/today";
import { readToday } from "@/lib/today-data";
import { SKILLS, type Skill } from "@/lib/skills";
import { currentBand, IELTS_KEYS, IELTS_SKILLS, TARGET } from "@/lib/progress";
import { readWeek } from "@/lib/week";
import { BandRuler, SKILL_PAGES } from "./band-ruler";
import { Bar } from "./bar";
import { deleteStudy } from "./actions";
import { StudyForm } from "./study-form";

type Entry = { id: number; studied_on: string; minutes: number; skill: Skill; note: string };

const WEEKDAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

function examLine(examDate: string | null, today: string) {
  if (!examDate) return "Chưa đặt ngày thi IELTS";
  return today === examDate ? "Hôm nay thi IELTS" : `Đã thi IELTS ngày ${formatDate(examDate)}`;
}

export default async function TodayPage() {
  const { supabase } = await requireSession();
  const today = todayInVietnam();
  const monday = mondayOf(today);

  const [{ settings, log, goal, done, dueErrors, dueCards }, recent, state] = await Promise.all([
    readWeek(supabase),
    supabase
      .from("study_log")
      .select("id, studied_on, minutes, skill, note")
      .order("studied_on", { ascending: false })
      .order("id", { ascending: false })
      .limit(10)
      .overrideTypes<Entry[], { merge: false }>(),
    readToday(supabase),
  ]);
  if (recent.error) throw new Error(`TodayPage: ${recent.error.message}`);

  const { exam_date: examDate = null, registration_due: registrationDue = null, exported_at: exportedAt = null } = settings ?? {};
  const tasks = planToday({
    ...state, today, examDate, dueErrors, dueCards, minutesLeft: goal - done,
  });
  const toRegister = registrationDue ? daysBetween(today, registrationDue) : -1;
  const exportDays = exportedAt ? daysBetween(todayInVietnam(new Date(exportedAt)), today) : null;

  const [first, ...others] = [...tasks.filter((task) => !task.done), ...tasks.filter((task) => task.done)];
  const nextTask = first && !first.done ? first : null;
  const rest = nextTask ? others : tasks;
  const days = examDate ? daysBetween(today, examDate) : null;
  const perDay = Array.from({ length: 7 }, (_, i) => {
    const day = addDays(monday, i);
    return { day, minutes: log.filter((row) => row.studied_on === day).reduce((sum, row) => sum + row.minutes, 0) };
  });
  const tallest = Math.max((goal / 7) * 1.5, ...perDay.map((row) => row.minutes));

  return (
    <>
      <header className="head today">
        <div className="today-grid">
          <div className="stack">
            {days !== null && days > 0 ? (
              <div className="countdown">
                <strong aria-hidden>{days}</strong>
                <div>
                  <h1><span className="sr">Còn {days} </span>ngày tới kỳ thi IELTS</h1>
                  <p>{formatDate(examDate)} <Link href="/cai-dat">Đổi ngày</Link></p>
                </div>
              </div>
            ) : (
              <div>
                <h1>{examLine(examDate, today)}</h1>
                {!examDate && <p className="lead"><Link href="/cai-dat">Đặt ngày thi</Link> để web chia việc theo số ngày còn lại.</p>}
              </div>
            )}
            <section className="first-task">
              {nextTask ? (
                <>
                  <p>{isTet(today) ? "Tuần Tết, học nhẹ thôi" : "Việc đầu tiên hôm nay"}</p>
                  <h2>{nextTask.title}</h2>
                  <p>{nextTask.why}.</p>
                  <div><Link className="button" href={nextTask.href}>Bắt đầu, khoảng {nextTask.minutes} phút</Link></div>
                </>
              ) : (
                <>
                  <h2>Xong việc hôm nay</h2>
                  <p>Muốn học thêm thì chọn kỹ năng thấp nhất trên thước band.</p>
                </>
              )}
            </section>
          </div>
          <BandRuler target={TARGET} rows={IELTS_KEYS.map((skill) => ({
            label: IELTS_SKILLS[skill], href: SKILL_PAGES[skill], band: currentBand(state.points, skill),
          }))} />
        </div>
      </header>
      {toRegister >= 0 && toRegister <= 21 && (
        <div className="notice">
          <Link href="/cai-dat">{toRegister === 0 ? "Hôm nay là hạn đăng ký thi" : `Còn ${toRegister} ngày tới hạn đăng ký thi`} ({formatDate(registrationDue)})</Link>
        </div>
      )}
      <div className="split">
        {rest.length > 0 && (
          <section className="section sheet">
            <h2>{nextTask ? "Sau đó" : "Đã làm hôm nay"}</h2>
            <ol className="rows">
              {rest.map((task) => (
                <li key={task.href}>
                  <div>
                    {task.done ? <span>{task.why === "Phần chính hôm nay đã xong" ? task.why : task.title}</span>
                      : <Link href={task.href}>{task.title}</Link>}
                    {!task.done && <div className="muted">{task.why}</div>}
                  </div>
                  <span className={task.done ? "state done" : "state"}>{task.done ? "✓ xong" : `${task.minutes} phút`}</span>
                </li>
              ))}
            </ol>
          </section>
        )}
        <section className="section sheet">
          <div className="sheet-head">
            <h2>Tuần này</h2>
            <p className="amount"><strong>{formatMinutes(done)}</strong> <span className="muted">/ {formatMinutes(goal)}</span></p>
          </div>
          <Bar value={done} max={goal} label="Giờ học tuần này" />
          <ol className="week">
            {perDay.map(({ day, minutes }, i) => (
              <li key={day} className={day === today ? "now" : day > today ? "ahead" : undefined}>
                <div className="day"><div style={{ height: `${(minutes / tallest) * 100}%` }} /></div>
                <span>{WEEKDAYS[i]}</span>
                <small>{minutes > 0 ? `${minutes}′` : <>&nbsp;<span className="sr">0 phút</span></>}</small>
              </li>
            ))}
          </ol>
          <details className="section-details">
            <summary>Ghi giờ học ngoài web</summary>
            <StudyForm today={today} />
          </details>
          {recent.data!.length > 0 && (
            <details className="section-details">
              <summary>Các buổi gần đây</summary>
              <ul className="log">
                {recent.data!.map((entry) => (
                  <li key={entry.id}>
                    <div>
                      {SKILLS[entry.skill]}, {formatMinutes(entry.minutes)}
                      <div className="muted">
                        <time dateTime={entry.studied_on}>{formatDate(entry.studied_on)}</time>
                        {entry.note && `. ${entry.note}`}
                      </div>
                    </div>
                    <form action={deleteStudy}>
                      <input type="hidden" name="id" value={entry.id} />
                      <button
                        className="link-button"
                        aria-label={`Xóa buổi ${SKILLS[entry.skill]} ngày ${formatDate(entry.studied_on)}`}
                      >
                        Xóa
                      </button>
                    </form>
                  </li>
                ))}
              </ul>
            </details>
          )}
        </section>
      </div>
      {recent.data!.length > 0 && (exportDays === null || exportDays >= 7) && (
        <p className="note-line">
          {exportDays === null ? "Anh chưa tải bản sao dữ liệu lần nào." : `Lần tải dữ liệu gần nhất cách đây ${exportDays} ngày.`}{" "}
          <a href="/api/xuat-du-lieu" download>Tải ngay</a>
        </p>
      )}
    </>
  );
}
