import en from "@/content/vocab/en.json";
import fr from "@/content/vocab/fr.json";
import frA2 from "@/content/vocab/fr-a2.json";
import { todayInVietnam } from "@/lib/dates";
import type { Card, Lang, Topic } from "./cards";

export const DECKS: Record<Lang, Topic[]> = { en: en.topics, fr: [...fr.topics, ...frA2.topics] };
/** Chủ đề tiếng Pháp A2 có id bắt đầu bằng a2-. */
export const levelOf = (topic: Topic) => (topic.id.startsWith("a2-") ? "A2" : "A1");
const IDS = new Set(Object.values(DECKS).flatMap((topics) => topics.flatMap((topic) => topic.cards.map((card) => card.id))));
export const isCard = (id: string) => IDS.has(id);

/** IELTS là chính nên học nhiều hơn; 8 thẻ mới mỗi ngày là mức khuyên trong bài học Từ vựng. */
export const NEW_PER_DAY: Record<Lang, number> = { en: 8, fr: 5 };
const MAX_DUE = 40;

export type Progress = { card_id: string; box: number; due_on: string; created_at: string };
export type SessionCard = Card & { box: number; fresh: boolean };

/** Thẻ tới hạn trước, rồi tới thẻ mới còn trong hạn mức ngày. extra: học thêm một đợt nữa. */
export function planSession(topics: Topic[], progress: Map<string, Progress>, today: string, lang: Lang,
  { topic, extra }: { topic?: Topic; extra: boolean }): { due: number; cards: SessionCard[] } {
  const seen = topics.flatMap((t) => t.cards).filter((card) => progress.has(card.id));
  const due = seen
    .filter((card) => progress.get(card.id)!.due_on <= today)
    .sort((a, b) => progress.get(a.id)!.due_on.localeCompare(progress.get(b.id)!.due_on));
  const startedToday = seen.filter((card) => todayInVietnam(new Date(progress.get(card.id)!.created_at)) === today).length;
  const room = extra ? NEW_PER_DAY[lang] : Math.max(0, NEW_PER_DAY[lang] - startedToday);
  const fresh = (topic ? [topic] : topics).flatMap((t) => t.cards).filter((card) => !progress.has(card.id)).slice(0, room);
  return {
    due: due.length,
    cards: [
      ...due.slice(0, MAX_DUE).map((card) => ({ ...card, box: progress.get(card.id)!.box, fresh: false })),
      ...fresh.map((card) => ({ ...card, box: 0, fresh: true })),
    ],
  };
}
