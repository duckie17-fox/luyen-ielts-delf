import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { daysBetween, formatDate, formatMinutes, mondayOf, todayInVietnam } from "@/lib/dates";
import { NOT_REVIEWED } from "@/lib/review";
import { isTet, planToday } from "@/lib/today";
import { readToday } from "@/lib/today-data";
import { SKILLS, type Skill } from "@/lib/skills";
import { Bar } from "./bar";
import { deleteStudy } from "./actions";
import { StudyForm } from "./study-form";

type Entry = { id: number; studied_on: string; minutes: number; skill: Skill; note: string };

function examLine(examDate: string | null, today: string) {
  if (!examDate) return "Chưa đặt ngày thi IELTS";
  const days = daysBetween(today, examDate);
  if (days > 0) return `Còn ${days} ngày tới kỳ thi IELTS`;
  return days === 0 ? "Hôm nay thi IELTS" : `Đã thi IELTS ngày ${formatDate(examDate)}`;
}

export default async function TodayPage() {
  const { supabase } = await requireSession();
  const today = todayInVietnam();
  const monday = mondayOf(today);

  const [settings, week, recent, due, cards, state] = await Promise.all([
    supabase.from("settings").select("exam_date, registration_due, hours_per_week, exported_at").maybeSingle(),
    supabase.from("study_log").select("minutes").gte("studied_on", monday).lte("studied_on", today),
    supabase
      .from("study_log")
      .select("id, studied_on, minutes, skill, note")
      .order("studied_on", { ascending: false })
      .order("id", { ascending: false })
      .limit(10)
      .overrideTypes<Entry[], { merge: false }>(),
    supabase
      .from("errors")
      .select("id", { count: "exact", head: true })
      .lte("due_on", today)
      .not("category", "in", `(${NOT_REVIEWED.join(",")})`),
    supabase.from("vocab_cards").select("card_id", { count: "exact", head: true }).lte("due_on", today),
    readToday(supabase),
  ]);
  const error = settings.error ?? week.error ?? recent.error ?? due.error ?? cards.error;
  if (error) throw new Error(`TodayPage: ${error.message}`);

  const goal = Number(settings.data?.hours_per_week ?? 8.5) * 60;
  const done = week.data!.reduce((sum, row) => sum + row.minutes, 0);

  const { exam_date: examDate = null, registration_due: registrationDue = null, exported_at: exportedAt = null } = settings.data ?? {};
  const tasks = planToday({
    ...state, today, examDate, dueErrors: due.count ?? 0, dueCards: cards.count ?? 0, minutesLeft: goal - done,
  });
  const toRegister = registrationDue ? daysBetween(today, registrationDue) : -1;
  const exportDays = exportedAt ? daysBetween(todayInVietnam(new Date(exportedAt)), today) : null;

  return (
    <>
      <h1>{examLine(examDate, today)}</h1>
      {toRegister >= 0 && toRegister <= 21 && (
        <div className="notice">
          <Link href="/cai-dat">{toRegister === 0 ? "Hôm nay là hạn đăng ký thi" : `Còn ${toRegister} ngày tới hạn đăng ký thi`} ({formatDate(registrationDue)})</Link>
        </div>
      )}
      <section className="section">
        <h2>{isTet(today) ? "Tuần Tết, học nhẹ thôi" : "Học gì hôm nay"}</h2>
        <ol className="tasks">
          {tasks.map((task) => (
            <li key={task.href}>
              <div>
                {task.done ? <span>✓ {task.why === "Phần chính hôm nay đã xong" ? task.why : `${task.title}, đã học hôm nay`}</span>
                  : <Link href={task.href}>{task.title}</Link>}
                {!task.done && <div className="muted">{task.why}</div>}
              </div>
              {!task.done && <span className="muted">khoảng {task.minutes} phút</span>}
            </li>
          ))}
        </ol>
      </section>
      <div className="columns">
        <section className="section">
          <h2>Tuần này, từ {formatDate(monday)}</h2>
          <p className="big">{formatMinutes(done)} / {formatMinutes(goal)}</p>
          <Bar value={done} max={goal} label="Giờ học tuần này" />
          <p className="muted">
            {done >= goal ? "Đã đủ giờ mục tiêu của tuần." : `Còn ${formatMinutes(goal - done)} để đủ mục tiêu.`}
          </p>
        </section>
        <section className="section">
          <h2>Ghi giờ học</h2>
          <StudyForm today={today} />
        </section>
      </div>
      {recent.data!.length > 0 && (exportDays === null || exportDays >= 7) && (
        <p className="muted">
          {exportDays === null ? "Anh chưa tải bản sao dữ liệu lần nào." : `Lần tải dữ liệu gần nhất cách đây ${exportDays} ngày.`}{" "}
          <a href="/api/xuat-du-lieu" download>Tải ngay</a>
        </p>
      )}
      <section className="section">
        <h2>Các buổi gần đây</h2>
        {recent.data!.length === 0 ? (
          <p className="muted">Chưa có buổi nào. Học xong ở đâu cũng ghi vào đây được, kể cả ngoài web.</p>
        ) : (
          <ul className="log">
            {recent.data!.map((entry) => (
              <li key={entry.id}>
                <div>
                  {SKILLS[entry.skill]}
                  <div className="muted">
                    <time dateTime={entry.studied_on}>{formatDate(entry.studied_on)}</time>
                    {entry.note && ` · ${entry.note}`}
                  </div>
                </div>
                <span className="amount">{formatMinutes(entry.minutes)}</span>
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
        )}
      </section>
    </>
  );
}
