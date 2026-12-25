import { expect, test } from "vitest";
import { checkDictation, PER_SET, sentencesOf, setItem, setsOf } from "../lib/dictation";
import { audioOf, scriptOf } from "../lib/quiz/keys";
import { QUIZZES } from "../lib/quiz/tests";
import { RESOURCES, startWith } from "../lib/resources";

test("chỉ đúng từ sai, từ sót và từ thừa", () => {
  const { words, extra, right } = checkDictation("I've seen the daily rates on your site.", "Ive seen daily rate on on your site", "en");
  expect(words.filter((word) => !word.ok)).toEqual([{ word: "the", ok: false }, { word: "rates", ok: false, given: "rate" }]);
  expect(extra).toEqual(["on"]);
  expect(right).toBe(6);
});

test("bỏ qua dấu câu, hoa thường, gạch nối; tiếng Pháp giữ dấu và dấu nháy", () => {
  const ok = (a: string, b: string, lang: "en" | "fr") => checkDictation(a, b, lang).words.every((word) => word.ok);
  expect(ok("Well-known, at 10.30!", "well known at 10:30", "en")).toBe(true);
  expect(ok("We need two.", "we need 2", "en")).toBe(true);
  expect(ok("L’œuvre est là.", "l'oeuvre est là", "fr")).toBe(true);
  expect(ok("L'eau est là.", "l'eau est la", "fr")).toBe(false);
  expect(ok("Nothing here at all", "", "en")).toBe(false);
});

test("mọi băng đều cắt được câu, đúng giờ, không lặp, không có lượt quá ngắn hay quá dài", () => {
  for (const quiz of QUIZZES.filter(({ audio }) => audio)) {
    quiz.parts.forEach((_, i) => {
      const timing = audioOf(quiz.id).parts[i];
      const sentences = sentencesOf(scriptOf(quiz.id).parts[i].lines, timing.pieces);
      expect(sentences.length, `${quiz.id} phần ${i + 1}`).toBeGreaterThanOrEqual(4);
      expect(new Set(sentences.map(({ text }) => text)).size).toBe(sentences.length);
      for (const { at, end, text } of sentences) {
        expect(end, text).toBeGreaterThan(at);
        expect(end).toBeLessThanOrEqual(timing.seconds + 1);
      }
      const sets = setsOf(sentences);
      expect(sets.flat()).toEqual(sentences);
      expect(Math.max(...sets.map((set) => set.length))).toBeLessThan(PER_SET * 1.5);
      expect(setItem(quiz.id, 4, sets.length).length).toBeLessThanOrEqual(40);
    });
  }
});

test("nguồn nên dùng trước đều có thật, đúng tiếng và đúng kỹ năng", () => {
  for (const lang of ["en", "fr"] as const)
    for (const skill of new Set(RESOURCES.filter((r) => r.lang === lang).flatMap((r) => r.skill)))
      expect(RESOURCES.find((r) => r.id === startWith(lang, skill))?.skill, `${lang} ${skill}`).toContain(skill);
});
