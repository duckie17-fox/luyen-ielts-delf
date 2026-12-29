import type { Category } from "@/lib/writing/feedback";

/** Danh sách chủ điểm, theo thứ tự nên học. Nội dung ở content/grammar/<id>.json, chỉ đọc ở phía server. */
export const TOPICS = [
  { id: "en-countable", level: "B1", title: "Danh từ đếm được và số nhiều" },
  { id: "en-agreement", level: "B1", title: "Hòa hợp chủ ngữ và động từ" },
  { id: "en-gerund-inf", level: "B1", title: "V-ing và to V" },
  { id: "en-articles", level: "B2", title: "Mạo từ" },
  { id: "en-perfect-past", level: "B2", title: "Hiện tại hoàn thành và quá khứ" },
  { id: "en-prepositions", level: "B2", title: "Giới từ" },
  { id: "en-run-ons", level: "B2", title: "Câu dính, câu cụt và dấu phẩy" },
  { id: "en-complex", level: "B2", title: "Câu ghép và câu phức" },
  { id: "en-relative", level: "B2", title: "Mệnh đề quan hệ" },
  { id: "en-comparison", level: "B2", title: "So sánh và số liệu" },
  { id: "en-passive", level: "B2", title: "Bị động" },
  { id: "en-conditionals", level: "B2", title: "Câu điều kiện" },
  { id: "en-parallel", level: "B2", title: "Cấu trúc song song" },
  { id: "en-hedging", level: "C1", title: "Nói giảm mức chắc chắn" },
  { id: "en-nominalisation", level: "C1", title: "Danh từ hóa" },
  { id: "en-inversion", level: "C1", title: "Đảo ngữ và câu chẻ" },
  { id: "fr-etre-avoir", level: "A1", title: "être and avoir" },
  { id: "fr-gender-number", level: "A1", title: "Gender and number of nouns" },
  { id: "fr-articles", level: "A1", title: "Articles le, un, du" },
  { id: "fr-er-verbs", level: "A1", title: "-er verbs" },
  { id: "fr-negation", level: "A1", title: "Negatives" },
  { id: "fr-adjectives", level: "A1", title: "Adjectives" },
  { id: "fr-possessives", level: "A1", title: "Possessives mon, ton, son" },
  { id: "fr-questions", level: "A1", title: "Asking questions" },
  { id: "fr-near-future", level: "A1", title: "aller and the near future" },
  { id: "fr-irregular", level: "A1", title: "Irregular verbs" },
  { id: "fr-places", level: "A1", title: "Prepositions of place" },
  { id: "fr-passe-compose", level: "A1", title: "Passé composé" },
  { id: "fr-pc-etre", level: "A2", title: "Passé composé with être" },
  { id: "fr-imparfait", level: "A2", title: "Imparfait" },
  { id: "fr-pc-imparfait", level: "A2", title: "Passé composé or imparfait" },
  { id: "fr-futur-simple", level: "A2", title: "Futur simple" },
  { id: "fr-object-pronouns", level: "A2", title: "Object pronouns" },
  { id: "fr-y-en", level: "A2", title: "y and en" },
  { id: "fr-relatives", level: "A2", title: "qui, que, où" },
  { id: "fr-comparatives", level: "A2", title: "Comparatives" },
  { id: "fr-reflexive", level: "A2", title: "Reflexive verbs" },
  { id: "fr-imperative", level: "A2", title: "Commands and advice" },
  { id: "fr-time", level: "A2", title: "Time expressions" },
  { id: "fr-connectors", level: "A2", title: "Linking words and clauses" },
] as const;

export type TopicId = (typeof TOPICS)[number]["id"];
export type Lang = "en" | "fr";
export const langOf = (id: string): Lang => (id.startsWith("fr-") ? "fr" : "en");
export const topicsOf = (lang: Lang) => TOPICS.filter((topic) => langOf(topic.id) === lang);
export const findTopic = (id: string) => TOPICS.find((topic) => topic.id === id);

export const PLACEMENTS = [
  { id: "en", title: "Tiếng Anh", topics: topicsOf("en") },
  { id: "fr-a1", title: "Tiếng Pháp A1", topics: topicsOf("fr").filter((topic) => topic.level === "A1") },
  { id: "fr-a2", title: "Tiếng Pháp A2", topics: topicsOf("fr").filter((topic) => topic.level === "A2") },
] as const;
export const findPlacement = (id: string) => PLACEMENTS.find((placement) => placement.id === id);

/** Từ 9/12 câu đúng là coi như nắm được chủ điểm. */
export const PASS = 0.75;

/** Loại lỗi trong bài viết ứng với chủ điểm nào, để mở thẳng bài cần học lại. */
const FOR_CATEGORY: Partial<Record<Category, TopicId>> = {
  article: "en-articles", preposition: "en-prepositions", agreement: "en-agreement", tense: "en-perfect-past",
  plural: "en-countable", structure: "en-complex", punctuation: "en-run-ons",
};
export const topicFor = (category: string) => findTopic(category) ?? findTopic(FOR_CATEGORY[category as Category] ?? "");
