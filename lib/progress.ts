import { addDays, daysBetween, mondayOf } from "./dates";

export const IELTS_SKILLS = { listening: "Nghe", reading: "Đọc", writing: "Viết", speaking: "Nói" } as const;
export type IeltsSkill = keyof typeof IELTS_SKILLS;
export const IELTS_KEYS = Object.keys(IELTS_SKILLS) as IeltsSkill[];

/** Đích từng kỹ năng khi thi IELTS. */
export const TARGET = 7.5;

export const SOURCES = { web: "web ước lượng", self: "tự chấm", mock: "đề thử bên ngoài", official: "thi thật" } as const;
export type Source = keyof typeof SOURCES;
export type Point = { skill: IeltsSkill; date: string; band: number; source: Source; note: string };

export const EXAMS = {
  ielts: "IELTS", "delf-a1": "DELF A1", "delf-a2": "DELF A2", "delf-b1": "DELF B1", "delf-b2": "DELF B2",
} as const;
export type Exam = keyof typeof EXAMS;
export type ExternalScore = Record<IeltsSkill, number | null> & {
  id: number; exam: Exam; kind: Exclude<Source, "web">; taken_on: string; note: string;
};

export const externalPoints = (rows: ExternalScore[]): Point[] =>
  rows.filter((row) => row.exam === "ielts").flatMap((row) => IELTS_KEYS.flatMap((skill) => {
    const band = row[skill];
    return band === null ? [] : [{ skill, date: row.taken_on, band, source: row.kind, note: row.note }];
  }));

export const byDate = (points: Point[]) => [...points].sort((a, b) => a.date.localeCompare(b.date));

/** Band hiện tại của một kỹ năng: trung bình ba điểm mới nhất. null nếu chưa có điểm. */
export function currentBand(points: Point[], skill: IeltsSkill): number | null {
  const last = byDate(points).filter((point) => point.skill === skill).slice(-3);
  return last.length ? last.reduce((sum, point) => sum + point.band, 0) / last.length : null;
}

/** Số phút học của từng tuần, cũ nhất trước, tuần này cuối cùng. */
export function weeklyMinutes(rows: { studied_on: string; minutes: number }[], today: string, count = 8) {
  const last = mondayOf(today);
  const weeks = Array.from({ length: count }, (_, i) => ({ monday: addDays(last, -7 * (count - 1 - i)), minutes: 0 }));
  for (const row of rows) {
    const week = weeks[count - 1 - daysBetween(mondayOf(row.studied_on), last) / 7];
    if (week && row.studied_on <= today) week.minutes += row.minutes;
  }
  return weeks;
}
