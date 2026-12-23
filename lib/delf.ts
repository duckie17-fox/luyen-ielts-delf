import a1 from "@/content/delf-tasks/a1.json";
import a2 from "@/content/delf-tasks/a2.json";
import { READY, type Level, type ReadyLevel } from "./french";
import type { ResultRow } from "./grammar/progress";
import type { Attempt } from "./quiz/attempts";

export type WritingTask = {
  title: string; minutes: number; minWords: number; instruction: string; help: string;
  sample: string; notes: string[]; checklist: string[];
};
export type SpeakingTask = Omit<WritingTask, "minWords" | "sample"> & {
  prompts: string[]; sample: { who: string; text: string }[];
};
export type DelfTasks = { level: string; writing: WritingTask[]; speaking: SpeakingTask[] };

export const DELF_TASKS: Record<ReadyLevel, DelfTasks> = { A1: a1, A2: a2 };
export const isReady = (level: unknown): level is ReadyLevel => READY.includes(level as ReadyLevel);

export const SELF_PARTS = { viet: "Viết", noi: "Nói" } as const;
export type SelfPart = keyof typeof SELF_PARTS;
export const checklistOf = (level: ReadyLevel, part: SelfPart) =>
  DELF_TASKS[level][part === "viet" ? "writing" : "speaking"].map((task) => task.checklist);
export const selfItem = (level: ReadyLevel, part: SelfPart) => `${level.toLowerCase()}-${part}`;

/** Mỗi phần thi 25 điểm. */
export const pointsOf = (correct: number, total: number) => (total === 0 ? 0 : Math.round((correct / total) * 50) / 2);

export type PartScore = { part: "Nghe" | "Đọc" | "Viết" | "Nói"; points: number | null };
/** Điểm mới nhất của bốn phần trong đề DELF. */
export function examScores(level: ReadyLevel, attempts: Attempt[], results: ResultRow[]): PartScore[] {
  const id = level.toLowerCase();
  const quiz = (kind: string) => attempts.find((a) => a.test_id === `${id}-${kind}` && a.points !== null)?.points ?? null;
  const self = (part: SelfPart) => {
    const row = results.find((r) => r.kind === "delf" && r.item_id === selfItem(level, part));
    return row ? pointsOf(row.correct!, row.total!) : null;
  };
  return [
    { part: "Nghe", points: quiz("co") }, { part: "Đọc", points: quiz("ce") },
    { part: "Viết", points: self("viet") }, { part: "Nói", points: self("noi") },
  ];
}

/** Đỗ khi tổng từ 50/100 và không phần nào dưới 5. null khi chưa làm đủ bốn phần. */
export function verdict(scores: PartScore[]): { total: number; passed: boolean } | null {
  if (scores.some(({ points }) => points === null)) return null;
  const total = scores.reduce((sum, { points }) => sum + points!, 0);
  return { total, passed: total >= 50 && scores.every(({ points }) => points! >= 5) };
}

/** Kỳ thi yêu cầu gì ở mỗi cấp và mốc trong kế hoạch. */
export const LEVEL_INFO: Record<Level, { can: string; when: string }> = {
  A1: { can: "Giới thiệu bản thân, hỏi giá, hỏi giờ, viết tin nhắn ngắn.", when: "Nền cho A2, không cần thi" },
  A2: { can: "Kể chuyện đã qua, hẹn, mời, từ chối, viết hai bài từ 60 từ.", when: "Thi khoảng 11/2027" },
  B1: { can: "Nêu và bảo vệ ý kiến, viết một bài từ 160 từ, xử lý tình huống khi du lịch và đi làm.", when: "Thi khoảng 5/2028" },
  B2: { can: "Lập luận có dẫn chứng, viết bài 250 từ, trình bày một quan điểm rồi tranh luận.", when: "Đích, thi khoảng 11/2028" },
};
