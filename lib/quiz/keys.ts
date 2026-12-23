import "server-only"; // đáp án và lời thoại không gửi xuống trình duyệt khi đang làm bài
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { findQuiz, type Quiz } from "./tests";
import type { AnswerKey, Script, Timing } from "./types";

const FOLDERS: Record<Quiz["section"], string> = { doc: "reading", nghe: "listening", delf: "delf" };
const cache = new Map<string, unknown>();

function read<T>(id: string, kind: "answers" | "script" | "audio"): T {
  const test = findQuiz(id); // id lấy từ danh sách có sẵn, không ghép đường dẫn từ dữ liệu gửi lên
  if (!test) throw new Error(`Không có đề ${id}`);
  const file = join(process.cwd(), "content", FOLDERS[test.section], `${test.id}.${kind}.json`);
  if (!cache.has(file)) cache.set(file, JSON.parse(readFileSync(file, "utf8")));
  return cache.get(file) as T;
}

export const answerKey = (id: string) => read<AnswerKey>(id, "answers");
export const audioOf = (id: string) => read<Timing>(id, "audio");
export const scriptOf = (id: string) => read<Script>(id, "script");
