import en from "@/content/vocab/en.json";
import fr from "@/content/vocab/fr.json";
import frA2 from "@/content/vocab/fr-a2.json";
import frB1 from "@/content/vocab/fr-b1.json";
import frDaily from "@/content/vocab/fr-daily.json";
import zh from "@/content/vocab/zh.json";
import { todayInVietnam } from "@/lib/dates";
import type { Card, HanziCard, Lang, Topic } from "./cards";

const FIRST_FRENCH = fr.topics.find((topic) => topic.id === "greetings")!; // chào hỏi học trước cả đồ vật quanh nhà
/** Thứ tự chủ đề là thứ tự nên học: từ đời thường tới khó dần. */
export const DECKS: Record<Lang, Topic[]> = {
  en: en.topics, fr: [FIRST_FRENCH, ...frDaily.topics, ...fr.topics.filter((topic) => topic !== FIRST_FRENCH), ...frA2.topics, ...frB1.topics], zh: zh.topics,
};
export const HANZI_TOPICS: (Omit<Topic, "cards"> & { cards: HanziCard[] })[] = zh.topics;
/** Bậc của chủ đề tiếng Pháp, đọc từ tiền tố của id. */
export const FRENCH_LEVELS = [
  { prefix: "daily-", title: "Everyday basics" }, { prefix: "", title: "A1" },
  { prefix: "a2-", title: "A2" }, { prefix: "b1-", title: "B1" },
];
export const levelOf = (topic: Topic) => (topic === FIRST_FRENCH ? FRENCH_LEVELS[0] : FRENCH_LEVELS.find(({ prefix }) => prefix && topic.id.startsWith(prefix)) ?? FRENCH_LEVELS[1]).title;
const IDS = new Set(Object.values(DECKS).flatMap((topics) => topics.flatMap((topic) => topic.cards.map((card) => card.id))));
export const isCard = (id: string) => IDS.has(id);

/** Số thẻ mới mỗi ngày. Thẻ tiếng Trung phải viết từng nét nên lâu hơn. */
export const NEW_PER_DAY: Record<Lang, number> = { en: 8, fr: 8, zh: 5 };
const MAX_DUE = 40;

export type Progress = { card_id: string; box: number; due_on: string; created_at: string };
export type SessionCard<C extends Card = Card> = C & { box: number; fresh: boolean };

/** Thẻ tới hạn trước, rồi tới thẻ mới còn trong hạn mức ngày. extra: học thêm một đợt nữa. */
export function planSession<C extends Card>(topics: (Omit<Topic, "cards"> & { cards: C[] })[], progress: Map<string, Progress>, today: string, lang: Lang,
  { topic, extra }: { topic?: Omit<Topic, "cards"> & { cards: C[] }; extra: boolean }): { due: number; cards: SessionCard<C>[] } {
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
