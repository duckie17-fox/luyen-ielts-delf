import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { findPlacement, findTopic } from "./topics";
import type { Exercise, Topic } from "./types";

const cache = new Map<string, Topic>();

export function readTopic(id: string): Topic {
  if (!findTopic(id)) throw new Error(`Không có chủ điểm ${id}`);
  if (!cache.has(id)) cache.set(id, JSON.parse(readFileSync(join(process.cwd(), "content", "grammar", `${id}.json`), "utf8")));
  return cache.get(id)!;
}

/** Câu bài tập ứng với một thẻ trong Sổ lỗi, ví dụ "en-articles:3". */
export function exerciseOf(source: string): Exercise | null {
  const [id, n] = source.split(":");
  return findTopic(id) ? (readTopic(id).exercises[Number(n) - 1] ?? null) : null;
}

export type PlacementItem = Exercise & { topic: string };
/** Kiểm tra xếp mức: hai câu tiêu biểu của mỗi chủ điểm, đi từ dễ tới khó. */
export const placementItems = (id: string): PlacementItem[] =>
  (findPlacement(id)?.topics ?? []).flatMap(({ id }) => readTopic(id).placement.map((item) => ({ ...item, topic: id })));
