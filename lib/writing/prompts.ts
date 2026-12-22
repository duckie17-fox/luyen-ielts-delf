import data from "@/content/writing-prompts.json";

export type Series = { name: string; values: number[] };
export type Figure =
  | { kind: "bar" | "line" | "table"; unit: string; categories: string[]; series: Series[] }
  | { kind: "process"; steps: string[] };
export type Task = 1 | 2;
export type WritingPrompt = { id: string; task: Task; title: string; text: string; figure?: Figure };

/** Đề tự soạn. Số liệu trong biểu đồ là giả định. Thêm đề thì giữ id cũ, vì bài đã nộp trỏ tới id. */
export const PROMPTS = data as WritingPrompt[];
export const CUSTOM_PROMPT = "tu-nhap";

export const findPrompt = (id: string) => PROMPTS.find((prompt) => prompt.id === id);
export const MIN_WORDS: Record<Task, number> = { 1: 150, 2: 250 };
export const TIME_LIMIT: Record<Task, number> = { 1: 20, 2: 40 }; // phút
export const MIN_TO_GRADE = 40; // dưới mức này không đủ để chấm
export const MAX_ESSAY = 12_000; // ký tự, khớp ràng buộc trong database
export const MAX_PROMPT = 4_000;
