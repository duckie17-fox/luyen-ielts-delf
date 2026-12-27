import a1Ce from "@/content/delf/a1-ce.json";
import a1Co from "@/content/delf/a1-co.json";
import a1Doc from "@/content/delf/a1-doc.json";
import a1Nghe from "@/content/delf/a1-nghe.json";
import a2Ce from "@/content/delf/a2-ce.json";
import a2Co from "@/content/delf/a2-co.json";
import a2Doc from "@/content/delf/a2-doc.json";
import a2Nghe from "@/content/delf/a2-nghe.json";
import l0 from "@/content/listening/l0.json";
import l1 from "@/content/listening/l1.json";
import l2 from "@/content/listening/l2.json";
import l3 from "@/content/listening/l3.json";
import l4 from "@/content/listening/l4.json";
import r0 from "@/content/reading/r0.json";
import r1 from "@/content/reading/r1.json";
import r2 from "@/content/reading/r2.json";
import r3 from "@/content/reading/r3.json";
import r4 from "@/content/reading/r4.json";
import type { TestContent } from "./types";

/**
 * section: trang chứa đề. use: đề thật, bài ngắn làm từng phần, hay test đầu vào.
 * minutes: giờ làm cả đề và từng phần; đề nghe tính theo file âm thanh nên chỉ dùng để giới thiệu.
 */
export type Quiz = TestContent & {
  section: "doc" | "nghe" | "delf"; lang: "en" | "fr"; use: "full" | "short" | "placement";
  audio: boolean; minutes: { full: number; part: number }; level?: "A1" | "A2";
};
const quiz = (content: unknown, extra: Omit<Quiz, keyof TestContent>): Quiz => ({ ...(content as TestContent), ...extra });

const reading = { section: "doc", lang: "en", audio: false } as const;
const listening = { section: "nghe", lang: "en", audio: true } as const;
const delf = { section: "delf", lang: "fr" } as const;

export const QUIZZES: Quiz[] = [
  quiz(r0, { ...reading, use: "placement", minutes: { full: 25, part: 13 } }),
  quiz(r1, { ...reading, use: "full", minutes: { full: 60, part: 20 } }),
  quiz(r2, { ...reading, use: "full", minutes: { full: 60, part: 20 } }),
  quiz(r3, { ...reading, use: "full", minutes: { full: 60, part: 20 } }),
  quiz(r4, { ...reading, use: "full", minutes: { full: 60, part: 20 } }),
  quiz(l0, { ...listening, use: "placement", minutes: { full: 13, part: 7 } }),
  quiz(l1, { ...listening, use: "full", minutes: { full: 32, part: 8 } }),
  quiz(l2, { ...listening, use: "full", minutes: { full: 32, part: 8 } }),
  quiz(l3, { ...listening, use: "full", minutes: { full: 32, part: 8 } }),
  quiz(l4, { ...listening, use: "full", minutes: { full: 32, part: 8 } }),
  quiz(a1Nghe, { ...delf, level: "A1", use: "short", audio: true, minutes: { full: 9, part: 3 } }),
  quiz(a1Doc, { ...delf, level: "A1", use: "short", audio: false, minutes: { full: 15, part: 5 } }),
  quiz(a1Co, { ...delf, level: "A1", use: "full", audio: true, minutes: { full: 20, part: 5 } }),
  quiz(a1Ce, { ...delf, level: "A1", use: "full", audio: false, minutes: { full: 30, part: 8 } }),
  quiz(a2Nghe, { ...delf, level: "A2", use: "short", audio: true, minutes: { full: 18, part: 3 } }),
  quiz(a2Doc, { ...delf, level: "A2", use: "short", audio: false, minutes: { full: 36, part: 6 } }),
  quiz(a2Co, { ...delf, level: "A2", use: "full", audio: true, minutes: { full: 25, part: 6 } }),
  quiz(a2Ce, { ...delf, level: "A2", use: "full", audio: false, minutes: { full: 30, part: 8 } }),
];
export const findQuiz = (id: string) => QUIZZES.find((test) => test.id === id);
export const quizzesOf = (section: Quiz["section"], use?: Quiz["use"]) =>
  QUIZZES.filter((test) => test.section === section && (!use || test.use === use));

/** Tên một phần: đề đọc gọi là bài, đề nghe và DELF gọi là phần. */
export const partName = (test: Quiz) => (test.section === "doc" ? "Bài" : "Phần");

/** Đọc ?phan=: null là cả đề, undefined là không hợp lệ. */
export function readPart(test: TestContent, value: unknown): number | null | undefined {
  if (value === undefined || value === null) return null;
  const part = Number(value);
  return Number.isInteger(part) && part >= 1 && part <= test.parts.length ? part : undefined;
}
export const pickParts = (test: TestContent, part: number | null) => (part === null ? test.parts : [test.parts[part - 1]]);
export const attemptTitle = (test: Quiz, part: number | null) =>
  part === null ? `${test.title}${test.use === "full" ? ", cả đề" : ""}`
  : `${test.title}, ${partName(test).toLowerCase()} ${part}: ${test.parts[part - 1].title}`;

/** Đường dẫn trang làm bài và trang kết quả, theo mục chứa đề. */
export const quizUrl = (test: Quiz, part: number | null, practice = false) =>
  `/${test.section}/lam-bai?de=${test.id}${part ? `&phan=${part}` : ""}${practice ? "&che-do=luyen" : ""}`;
export const resultUrl = (test: Quiz, id: number) => `/${test.section}/ket-qua/${id}`;
