import type { Resource } from "@/lib/resources";

export type Lang = Resource["lang"] | "zh";
/**
 * Trong example, phần [trong ngoặc] là chỗ người học phải gõ lại; also là cách nói khác cũng đúng ở đúng chỗ đó.
 * Tiến độ lưu theo id, nên không đổi id đã dùng.
 */
export type Card = {
  id: string; term: string; meaning: string; example: string; translation?: string; also?: string[]; note: string;
};
/** Thẻ tiếng Trung: học bằng cách viết lại term từng nét. */
export type HanziCard = Card & { pinyin: string; hanviet: string; examplePinyin: string };
export type Topic = { id: string; title: string; cards: Card[] };

export function splitExample(example: string) {
  const [before = "", answer = "", after = ""] = example.split(/[[\]]/);
  return { before, answer, after };
}

/** Chữ cái đầu của từng từ, để biết đang hỏi cụm nào mà không lộ đáp án. */
export const hint = (answer: string) =>
  answer.split(" ").map((word) => ([...word].length === 1 ? word : `${[...word][0]}…`)).join(" ");

const withoutMarks = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").normalize("NFC");
/** Đúng chữ, chỉ sai dấu (é, è, ç…). Gọi khi đã biết hai chuỗi khác nhau. */
export const sameButMarks = (a: string, b: string, same: (a: string, b: string) => boolean) =>
  same(withoutMarks(a), withoutMarks(b));
