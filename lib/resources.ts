import data from "@/content/resources.json";

export type Resource = {
  id: string; lang: "en" | "fr"; skill: string[]; level: string; title: string; url: string; use: string;
  cost: string; check: string;
};
// Nguồn "indirect" chưa thấy đúng trang gốc, nên chưa đưa lên web cho tới khi có người mở thử.
export const RESOURCES = (data as Resource[]).filter((resource) => resource.check === "seen");
export const isResource = (id: string) => RESOURCES.some((resource) => resource.id === id);

export const LANGS = { en: "Tiếng Anh", fr: "Tiếng Pháp" } as const;
