import { PASS, topicsOf, type Lang } from "./topics";

export type ResultRow = { kind: string; item_id: string; correct: number | null; total: number | null; detail: unknown; created_at: string };
export type TopicStatus = { best: number | null; total: number; state: "passed" | "weak" | "known" | "new" };

/**
 * Trạng thái từng chủ điểm từ các lượt làm, mới nhất đứng trước.
 * passed: đã đạt bài tập; weak: chưa đạt hoặc sai trong bài xếp mức; known: đúng hết trong bài xếp mức; new: chưa biết.
 */
export function topicStatus(rows: ResultRow[], lang: Lang): Map<string, TopicStatus> {
  return new Map(topicsOf(lang).map(({ id, level }): [string, TopicStatus] => {
    const drills = rows.filter((row) => row.kind === "grammar" && row.item_id === id && row.total);
    const best = drills.reduce<ResultRow | null>((top, row) => (!top || row.correct! / row.total! > top.correct! / top.total! ? row : top), null);
    if (best) {
      const passed = best.correct! / best.total! >= PASS;
      return [id, { best: best.correct, total: best.total!, state: passed ? "passed" : "weak" }];
    }
    const placement = rows.find((row) => row.kind === "placement" && row.item_id === (lang === "en" ? "en" : `fr-${level.toLowerCase()}`));
    const wrong = (placement?.detail as { wrong?: string[] } | undefined)?.wrong ?? [];
    return [id, { best: null, total: 12, state: !placement ? "new" : wrong.includes(id) ? "weak" : "known" }];
  }));
}

/** Nên học gì tiếp: chủ điểm yếu trước, rồi tới chủ điểm chưa biết, theo thứ tự danh sách. */
export function nextTopic(status: Map<string, TopicStatus>, lang: Lang) {
  const list = topicsOf(lang);
  return list.find(({ id }) => status.get(id)?.state === "weak") ?? list.find(({ id }) => status.get(id)?.state === "new") ?? null;
}
