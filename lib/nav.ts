export type StudyLang = "en" | "fr" | "zh";
export const STUDY_LANGS: Record<StudyLang, string> = { en: "Anh", fr: "Pháp", zh: "Trung" };
export const isStudyLang = (value: unknown): value is StudyLang => typeof value === "string" && Object.hasOwn(STUDY_LANGS, value);

const START: Record<StudyLang, string> = { en: "/tu-vung", fr: "/delf", zh: "/trung" };
const SHARED = /^\/(tien-bo|cai-dat|so-loi)?(\/|$)/;

/** Tiếng của trang đang mở. null: trang chung cho mọi tiếng, thanh bên giữ tiếng đã chọn lần trước. */
export function langOfPage(path: string, query: { get(name: string): string | null }): StudyLang | null {
  if (/^\/trung(\/|$)|^\/bai-hoc\/zh-/.test(path)) return "zh";
  if (/^\/delf(\/|$)|^\/(bai-hoc|ngu-phap)\/fr-/.test(path)) return "fr";
  if (/^\/(tu-vung|ngu-phap|thu-vien)(\/|$)/.test(path) && (query.get("tieng") === "fr" || query.get("bai")?.startsWith("fr"))) return "fr";
  return SHARED.test(path) ? null : "en";
}

/** Đổi tiếng thì mở trang cùng loại của tiếng kia; không có thì mở trang bắt đầu. */
export function switchTo(lang: StudyLang, path: string): string {
  const skill = path.match(/^(?:\/delf)?\/(nghe|doc|viet|noi)(?:\/|$)/)?.[1];
  if (skill && lang !== "zh") return lang === "fr" ? `/delf/${skill}` : `/${skill}`;
  const review = path.match(/^\/(tu-vung|ngu-phap|thu-vien)(?:\/|$)/)?.[1];
  if (review && lang !== "zh") return `/${review}${lang === "fr" ? "?tieng=fr" : ""}`;
  return START[lang];
}
