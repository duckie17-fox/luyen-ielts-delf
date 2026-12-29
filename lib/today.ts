import { daysBetween, isIsoDate } from "./dates";
import { currentBand, IELTS_SKILLS, type IeltsSkill, type Point } from "./progress";

export type Task = { title: string; href: string; minutes: number; why: string };
export type Main = IeltsSkill | "grammar";
export type TodayInput = {
  today: string; examDate: string | null;
  dueErrors: number;
  dueCards: number; // tiếng Anh và tiếng Pháp
  dueFrench: number; dueHanzi: number;
  minutesLeft: number; // tới mục tiêu tuần, âm nếu đã vượt
  points: Point[];
  tested: boolean; // đã làm test đầu vào phần nghe và đọc
  lastDone: Partial<Record<Main | "french" | "chinese", string>>; // ngày gần nhất
  next: Record<Main, { part: Omit<Task, "why">; whole: Omit<Task, "why"> }>;
  french: Omit<Task, "why"> | null;
};

/** Từ 28 Tết tới mùng 5: chỉ ôn thẻ cho khỏi quên. */
const TET = [["2027-02-04", "2027-02-10"], ["2028-01-24", "2028-01-30"], ["2029-02-11", "2029-02-17"]];
export const isTet = (day: string) => TET.some(([from, to]) => day >= from && day <= to);
export const isWeekend = (day: string) => isIsoDate(day) && [0, 6].includes(new Date(`${day}T00:00:00Z`).getUTCDay());

const MAINS: Main[] = ["listening", "reading", "writing", "speaking", "grammar"];
const NEVER = 60; // coi như đã bỏ 60 ngày

/** Hai tới bốn việc cho hôm nay. Việc đã làm hôm nay có done để không gợi ý mãi. */
export function planToday(input: TodayInput): (Task & { done?: boolean })[] {
  const { today, examDate, dueErrors, dueCards, lastDone, points } = input;
  const due = dueErrors + dueCards;
  const review: Task = dueErrors > 0
    ? { title: `Ôn ${dueErrors} lỗi tới hạn`, href: "/so-loi", minutes: 10, why: dueCards ? `Sau đó còn ${dueCards} thẻ từ` : "Ôn đúng ngày thì nhớ lâu nhất" }
    : dueCards > 0
      ? { title: `Ôn ${dueCards} thẻ từ vựng`, href: input.dueFrench > dueCards / 2 ? "/tu-vung?tieng=fr" : "/tu-vung", minutes: 10, why: "Ôn đúng ngày thì nhớ lâu nhất" }
      : { title: "Học thẻ từ vựng mới", href: "/tu-vung", minutes: 10, why: "Không còn gì tới hạn ôn" };
  if (isTet(today)) return [{ ...review, why: "Tuần Tết chỉ cần ôn thẻ" }];

  const toExam = examDate ? daysBetween(today, examDate) : null;
  const tasks: (Task & { done?: boolean })[] = [review];
  const french = input.french && { ...input.french, why: "Mỗi ngày một ít tiếng Pháp", done: lastDone.french === today };

  const chinese = {
    title: input.dueHanzi ? `Ôn ${input.dueHanzi} từ tiếng Trung` : "Viết từ tiếng Trung mới", href: "/trung", minutes: 10,
    why: input.dueHanzi ? "Viết lại đúng ngày thì nhớ nét lâu nhất" : "Mỗi ngày vài chữ", done: lastDone.chinese === today && !input.dueHanzi,
  };

  if (toExam === 0) return [{ title: "Đọc lại bài Trước và trong ngày thi", href: "/bai-hoc/exam-day", minutes: 5, why: "Hôm nay thi" }];
  if (toExam !== null && toExam < 0) return [review, ...(french ? [french] : []), chinese]; // thi xong IELTS thì chuyển sang hai tiếng còn lại

  if (!input.tested) {
    tasks.push({ title: "Làm test đầu vào", href: "/dau-vao", minutes: 60, why: "Để biết kỹ năng nào cần luyện trước, làm từng phần cũng được" });
  } else {
    const doneToday = MAINS.find((main) => lastDone[main] === today);
    // Kỹ năng bỏ lâu nhất đứng trước; kỹ năng thấp điểm được cộng thêm ngày để tới lượt sớm hơn.
    const bands = Object.keys(IELTS_SKILLS).map((skill) => currentBand(points, skill as IeltsSkill)).filter((band) => band !== null);
    const best = Math.max(...bands, 0);
    const score = (main: Main) => {
      const last = lastDone[main];
      const band = main === "grammar" ? null : currentBand(points, main);
      return (last ? daysBetween(last, today) : NEVER) + (band === null ? 0 : (best - band) * 3);
    };
    const main = doneToday ?? MAINS.reduce((top, other) => (score(other) > score(top) ? other : top));
    const last = lastDone[main];
    const whole = !doneToday && isWeekend(today) && input.minutesLeft >= input.next[main].whole.minutes;
    const enough = !doneToday && input.minutesLeft <= 0;
    if (!enough) {
      const days = last ? daysBetween(last, today) : null;
      const band = main === "grammar" ? null : currentBand(points, main);
      tasks.push({
        ...input.next[main][whole ? "whole" : "part"], done: doneToday !== undefined,
        why: doneToday ? "Phần chính hôm nay đã xong"
          : band !== null && band < best ? `Đang thấp hơn kỹ năng mạnh nhất ${(best - band).toFixed(1).replace(".", ",")} band`
          : days === null ? "Chưa luyện lần nào trên web" : `Lần gần nhất cách đây ${days} ngày`,
      });
    }
  }
  if (french && due < 60) tasks.push(french);
  if (due < 60) tasks.push(chinese);
  return tasks;
}
