import { expect, test } from "vitest";
import { hint, sameButMarks, splitExample, type Card } from "@/lib/vocab/cards";
import { DECKS, planSession, type Progress } from "@/lib/vocab/deck";
import { sameAnswer } from "@/lib/writing/text";

// Mười chủ đề IELTS đầu có 20 thẻ, bảy chủ đề thêm ở Đợt 7 có 18 thẻ.
const TOPIC_COUNT = { en: 17, fr: 24 };
const sizeOf = (lang: "en" | "fr", id: string, index: number) =>
  (lang === "en" ? (index < 10 ? 20 : 18) : id.startsWith("a2-") ? 25 : 15);

for (const lang of ["en", "fr"] as const) {
  const cards = DECKS[lang].flatMap((topic) => topic.cards.map((card) => ({ ...card, topic: topic.id })));

  test(`${lang}: đủ thẻ, id và cụm không trùng`, () => {
    expect(DECKS[lang]).toHaveLength(TOPIC_COUNT[lang]);
    for (const [index, topic] of DECKS[lang].entries()) {
      expect(topic.cards.map((card) => card.id)).toEqual(
        Array.from({ length: sizeOf(lang, topic.id, index) }, (_, i) => `${lang}-${topic.id}-${String(i + 1).padStart(2, "0")}`));
    }
    expect(new Set(cards.map((card) => card.term.toLowerCase())).size).toBe(cards.length);
  });

  test(`${lang}: câu ví dụ che được đúng một chỗ, gõ đúng thì khớp`, () => {
    for (const card of cards) {
      expect(card.example, card.id).toMatch(/^[^[\]]*(?<![\p{L}'])\[[\p{L}\d][\p{L}\d' -]*[\p{L}\d]\](?![\p{L}'])[^[\]]*$/u);
      const { answer, before, after } = splitExample(card.example);
      expect(answer.split(" ").length, card.id).toBeLessThanOrEqual(6);
      expect((before + after).toLowerCase().includes(answer.toLowerCase()), `${card.id} lộ đáp án`).toBe(false);
      for (const text of [card.meaning, card.note, ...(lang === "fr" ? [card.translation ?? ""] : [])]) expect(text.trim(), card.id).not.toBe("");
      for (const other of (card as Card).also ?? []) {
        expect(sameAnswer(other, answer), card.id).toBe(false);
        expect(hint(other).split(" ")[0], card.id).toBe(hint(answer).split(" ")[0]);
      }
      expect(card.example + card.term, card.id).toBe((card.example + card.term).normalize("NFC"));
    }
  });
}

test("gợi ý chữ đầu, nhận ra lỗi chỉ sai dấu", () => {
  expect(hint("gain knowledge of")).toBe("g… k… o…");
  expect(hint("à l'école")).toBe("à l…");
  expect(sameAnswer("L’École ", "l'école")).toBe(true);
  expect(sameAnswer("l'e\u0301cole", "l'école")).toBe(true);
  expect(sameAnswer("Une soeur", "une sœur")).toBe(true);
  expect(sameButMarks("l'ecole", "l'école", sameAnswer)).toBe(true);
  expect(sameButMarks("la école", "l'école", sameAnswer)).toBe(false);
});

test("một lượt: thẻ tới hạn trước, thẻ mới không quá hạn mức ngày, học thêm được", () => {
  const today = "2027-01-10";
  const [first, second] = DECKS.en;
  const row = (id: string, due_on: string, created_at: string): [string, Progress] => [id, { card_id: id, box: 2, due_on, created_at }];
  const progress = new Map([
    row(first.cards[0].id, "2027-01-10", "2027-01-05T03:00:00Z"),
    row(first.cards[1].id, "2027-01-08", "2027-01-05T03:00:00Z"),
    row(first.cards[2].id, "2027-01-11", "2027-01-09T18:00:00Z"), // 1 giờ sáng ngày 10 ở Việt Nam
    row("en-da-bo-01", "2027-01-01", "2027-01-01T00:00:00Z"), // thẻ đã gỡ khỏi nội dung
  ]);
  const plan = planSession(DECKS.en, progress, today, "en", { extra: false });
  expect(plan.due).toBe(2);
  expect(plan.cards.map((card) => card.id)).toEqual(
    [first.cards[1], first.cards[0], ...first.cards.slice(3, 10)].map((card) => card.id));
  expect(plan.cards.filter((card) => card.fresh)).toHaveLength(7);
  const more = planSession(DECKS.en, progress, today, "en", { topic: second, extra: true });
  expect(more.cards.filter((card) => card.fresh).map((card) => card.id)).toEqual(second.cards.slice(0, 8).map((card) => card.id));
});
