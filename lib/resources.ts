import data from "@/content/resources.json";

export type Resource = {
  id: string; lang: "en" | "fr"; skill: string[]; level: string; title: string; url: string; use: string;
  cost: string; check: string;
};
// Nguồn "indirect" chưa thấy đúng trang gốc, nên chưa đưa lên web cho tới khi có người mở thử.
export const RESOURCES = (data as Resource[]).filter((resource) => resource.check === "seen");
/** Nguồn nên dùng trước ở mỗi kỹ năng: ưu tiên tài liệu gốc của kỳ thi, rồi tới nguồn có lời thoại hoặc bài tập. */
const START: Record<Resource["lang"], Record<string, string>> = {
  en: { listening: "en-09", reading: "en-10", writing: "en-04", speaking: "en-06", pronunciation: "en-22", vocabulary: "en-29", grammar: "en-30" },
  fr: { listening: "fr-38", reading: "fr-32", writing: "fr-32", speaking: "fr-32", pronunciation: "fr-35", vocabulary: "fr-37", grammar: "fr-37" },
};
export const startWith = (lang: Resource["lang"], skill: string) => START[lang][skill];

export const isResource = (id: string) => RESOURCES.some((resource) => resource.id === id);

export const LANGS = { en: "Tiếng Anh", fr: "Tiếng Pháp" } as const;
