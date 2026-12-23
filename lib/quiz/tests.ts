import r1 from "@/content/reading/r1.json";
import r2 from "@/content/reading/r2.json";
import type { Test } from "./types";

export const READING_TESTS = [r1, r2] as unknown as Test[];
export const findTest = (id: string) => READING_TESTS.find((test) => test.id === id);

export const FULL_MINUTES = 60;
export const PART_MINUTES = 20;

/** Đọc ?phan=: null là cả đề, undefined là không hợp lệ. */
export function readPart(test: Test, value: unknown): number | null | undefined {
  if (value === undefined || value === null) return null;
  const part = Number(value);
  return Number.isInteger(part) && part >= 1 && part <= test.parts.length ? part : undefined;
}
export const pickParts = (test: Test, part: number | null) => (part === null ? test.parts : [test.parts[part - 1]]);
export const attemptTitle = (test: Test, part: number | null) =>
  part === null ? `${test.title}, cả đề` : `${test.title}, bài ${part}: ${test.parts[part - 1].title}`;
