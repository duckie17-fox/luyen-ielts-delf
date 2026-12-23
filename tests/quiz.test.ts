import { expect, test } from "vitest";
import { ANSWER_KEYS } from "@/lib/quiz/keys";
import { accuracyByKind, cleanAnswers, countCorrect, markEvidence, markParts, normalize, readingBand } from "@/lib/quiz/grade";
import { answerText, questionText } from "@/lib/quiz/review";
import { READING_TESTS } from "@/lib/quiz/tests";
import { numbersOf, partNumbers, VERDICTS, type Answers } from "@/lib/quiz/types";

// Chạy cho mọi đề, nên đề mới thêm vào cũng tự được kiểm.
for (const { id, parts } of READING_TESTS) {
  const key = ANSWER_KEYS[id];
  const perfect: Answers = Object.fromEntries(Object.entries(key).map(([n, k]) => [n, k.accept[0]]));

  test(`${id}: đủ 40 câu liên tục, mỗi câu một đáp án`, () => {
    const numbers = parts.flatMap(partNumbers);
    expect(numbers).toEqual(Array.from({ length: 40 }, (_, i) => i + 1));
    expect(Object.keys(key).map(Number)).toEqual(numbers);
  });

  test(`${id}: dẫn chứng có nguyên văn trong bài, đáp án hợp lệ`, () => {
    for (const part of parts) {
      const text = part.paragraphs.map((p) => p.text).join("\n");
      for (const group of part.groups) for (const n of numbersOf(group)) {
        const { accept, evidence, why } = key[n];
        expect(why, `câu ${n}`).not.toBe("");
        if (accept[0] === "NOT GIVEN") expect(evidence, `câu ${n}`).toBeNull();
        else expect(text.split(evidence!), `câu ${n}`).toHaveLength(2);
        if (group.kind === "gap") {
          for (const word of accept) {
            expect(evidence, `câu ${n}`).toContain(word);
            expect(word.split(" ").length).toBeLessThanOrEqual(group.limit);
          }
        } else {
          const listed =
            group.kind === "choice" ? group.items.find((item) => item.n === n)!.options
            : "options" in group ? group.options
            : VERDICTS[group.kind].map((name) => ({ key: name, text: "" }));
          const options = listed.map((option) => option.key);
          expect(options, `câu ${n}`).toContain(accept[0]);
        }
        expect(questionText(group, n), `câu ${n}`).not.toMatch(/[{}*]/);
      }
    }
  });

  test(`${id}: làm đúng hết được 40, bỏ trống hết được 0`, () => {
    const marks = markParts(parts, key, perfect);
    expect(countCorrect(marks)).toBe(40);
    expect(readingBand(marks)).toBe(9);
    expect(countCorrect(markParts(parts, key, {}))).toBe(0);
  });
}

test("chấm bỏ qua hoa thường, khoảng trắng, dấu cuối; không bỏ qua chính tả và số nhiều", () => {
  const [{ parts }] = READING_TESTS;
  const right = (n: number, value: string) =>
    markParts(parts, ANSWER_KEYS.r1, { [n]: value }).find((mark) => mark.n === n)!.correct;
  expect(right(12, "  MUSEUMS. ")).toBe(true);
  expect(right(12, "museum")).toBe(false);
  expect(right(9, "the mercury")).toBe(false);
  expect(normalize("it’s  A")).toBe("it's a");
});

test("chọn hai đáp án: đảo thứ tự vẫn đúng, chọn trùng chỉ được một điểm", () => {
  const [{ parts }] = READING_TESTS;
  const score = (a: string, b: string) => countCorrect(markParts(parts, ANSWER_KEYS.r1, { 25: a, 26: b }));
  expect([score("A", "C"), score("C", "A"), score("A", "A"), score("B", "C"), score("B", "D")]).toEqual([2, 2, 1, 1, 0]);
});

test("band theo số câu đúng; làm lẻ một bài thì không có band", () => {
  const marks = (correct: number, total = 40) =>
    Array.from({ length: total }, (_, i) => ({ n: i + 1, kind: "gap" as const, given: "x", correct: i < correct }));
  expect([40, 35, 33, 30, 29, 0].map((n) => readingBand(marks(n)))).toEqual([9, 8, 7.5, 7, 6.5, 2]);
  expect(readingBand(marks(13, 13))).toBeNull();
  expect(accuracyByKind(marks(30))).toEqual([{ kind: "gap", correct: 30, total: 40 }]);
});

test("dữ liệu gửi lên chỉ giữ câu có trong bài", () => {
  expect(cleanAnswers([1, 2, 3], { 1: " a ", 2: 5, 3: "", 9: "x", __proto__: "y" })).toEqual({ 1: "a" });
  expect(cleanAnswers([1], null)).toEqual({});
  expect(cleanAnswers([1], { 1: "x".repeat(500) })[1]).toHaveLength(80);
});

test("tô dẫn chứng giữ nguyên chữ của bài, kể cả khi hai dẫn chứng chồng nhau", () => {
  const key = { 1: { accept: [], evidence: "b c", why: "" }, 2: { accept: [], evidence: "c d", why: "" } };
  const pieces = markEvidence("a b c d e", [1, 2], key);
  expect(pieces.map((p) => p.text).join("")).toBe("a b c d e");
  expect(pieces.map((p) => p.numbers)).toEqual([[], [1], [1, 2], [2], []]);
});

test("kết quả ghi rõ nội dung lựa chọn", () => {
  const choice = READING_TESTS[0].parts[2].groups[0];
  expect(answerText(choice, 27, "B")).toBe("B: gives students a misleading sense of progress.");
  expect(questionText(READING_TESTS[0].parts[1].groups[1], 23)).toMatch(/^As \(22\) .* into the _____ and/);
});
