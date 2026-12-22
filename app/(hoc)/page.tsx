import { requireSession } from "@/lib/auth";
import { daysBetween, formatDate, formatMinutes, mondayOf, todayInVietnam } from "@/lib/dates";
import { SKILLS, type Skill } from "@/lib/skills";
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

  const [settings, week, recent] = await Promise.all([
    supabase.from("settings").select("exam_date, hours_per_week").maybeSingle(),
    supabase.from("study_log").select("minutes").gte("studied_on", monday).lte("studied_on", today),
    supabase
      .from("study_log")
      .select("id, studied_on, minutes, skill, note")
      .order("studied_on", { ascending: false })
      .order("id", { ascending: false })
      .limit(10)
      .overrideTypes<Entry[], { merge: false }>(),
  ]);
  const error = settings.error ?? week.error ?? recent.error;
  if (error) throw new Error(`TodayPage: ${error.message}`);

  const goal = Number(settings.data?.hours_per_week ?? 8.5) * 60;
  const done = week.data!.reduce((sum, row) => sum + row.minutes, 0);

  return (
    <>
      <h1>{examLine(settings.data?.exam_date ?? null, today)}</h1>
      <div className="columns">
        <section className="section">
          <h2>Tuần này, từ {formatDate(monday)}</h2>
          <p className="big">{formatMinutes(done)} / {formatMinutes(goal)}</p>
          <meter min={0} max={goal} value={Math.min(done, goal)} aria-label="Giờ học tuần này" />
          <p className="muted">
            {done >= goal ? "Đã đủ giờ mục tiêu của tuần." : `Còn ${formatMinutes(goal - done)} để đủ mục tiêu.`}
          </p>
        </section>
        <section className="section">
          <h2>Ghi giờ học</h2>
          <StudyForm today={today} />
        </section>
      </div>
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
