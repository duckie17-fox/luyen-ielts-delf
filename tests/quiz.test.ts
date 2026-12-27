import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { clipOf } from "@/app/(hoc)/_quiz/transcript";
import { droppedItem, scoreAttempt } from "@/lib/quiz/attempts";
import { cleanAnswers, correctFor, countCorrect, delfPoints, estimateBand, markEvidence, markParts, normalize } from "@/lib/quiz/grade";
import { answerKey, audioOf, scriptOf } from "@/lib/quiz/keys";
import { answerText, questionText } from "@/lib/quiz/review";
import { attemptTitle, findQuiz, QUIZZES } from "@/lib/quiz/tests";
import { partNumbers } from "@/lib/quiz/types";

const [R1, L1] = [findQuiz("r1")!, findQuiz("l1")!];
const KEY = answerKey("r1");

test("mọi đề trong danh sách có đáp án; đề nghe có lời thoại khớp giờ và file âm thanh", () => {
  for (const quiz of QUIZZES) {
    expect(Object.keys(answerKey(quiz.id)).map(Number), quiz.id).toEqual(quiz.parts.flatMap(partNumbers));
    if (!quiz.audio) continue;
    const [script, timing] = [scriptOf(quiz.id), audioOf(quiz.id)];
    expect(timing.parts, quiz.id).toHaveLength(quiz.parts.length);
    quiz.parts.forEach((part, i) => {
      expect(existsSync(`public/audio/${quiz.id}-${i + 1}.mp3`), `${quiz.id}-${i + 1}`).toBe(true);
      const { lines } = script.parts[i];
      const { pieces, seconds } = timing.parts[i];
      const spoken = lines.flatMap((line, n) => ("text" in line ? [n] : []));
      expect([...new Set(pieces.map((p) => p.line))], quiz.id).toEqual(spoken);
      expect(pieces.at(-1)!.end).toBeLessThanOrEqual(seconds);
      for (const n of partNumbers(part)) {
        const { evidence } = answerKey(quiz.id)[n];
        const clip = clipOf({ lines, pieces }, evidence)!;
        expect(clip["data-end"] - clip["data-at"], `${quiz.id} câu ${n}`).toBeGreaterThan(0.5);
      }
    });
  }
});

test("chấm bỏ qua hoa thường, khoảng trắng, dấu cuối; không bỏ qua chính tả và số nhiều", () => {
  const { parts } = R1;
  const right = (n: number, value: string) =>
    markParts(parts, KEY, { [n]: value }).find((mark) => mark.n === n)!.correct;
  expect(right(12, "  MUSEUMS. ")).toBe(true);
  expect(right(12, "museum")).toBe(false);
  expect(right(9, "the mercury")).toBe(false);
  expect(normalize("it’s  A")).toBe("it's a");
  for (const time of ["9.15am", "9:15 a.m.", "09.15 AM", "9.15 am."]) expect(normalize(time)).toBe("9:15 am");
  for (const phone of ["0770 0900 263", "07700-900-263", "07700 900263"]) expect(normalize(phone)).toBe("07700900263");
  expect([normalize("13-6"), normalize("0.75"), normalize("team"), normalize("7.30"), normalize("7.30 pm")]).toEqual(["13-6", "0:75", "team", "7:30", "7:30 pm"]);
});

test("chọn hai đáp án: đảo thứ tự vẫn đúng, chọn trùng chỉ được một điểm", () => {
  const { parts } = R1;
  const score = (a: string, b: string) => countCorrect(markParts(parts, KEY, { 25: a, 26: b }));
  expect([score("A", "C"), score("C", "A"), score("A", "A"), score("B", "C"), score("B", "D")]).toEqual([2, 2, 1, 1, 0]);
});

test("band theo số câu đúng; làm lẻ một bài thì không có band", () => {
  expect([40, 35, 33, 30, 29, 0].map((n) => estimateBand("doc", n, 40))).toEqual([9, 8, 7.5, 7, 6.5, 2]);
  expect([32, 31, 26].map((n) => estimateBand("nghe", n, 40))).toEqual([7.5, 7, 6.5]);
  expect(estimateBand("doc", 13, 13)).toBeNull();
  expect(estimateBand("nghe", 15, 20)).toBe(7); // test đầu vào tính gấp đôi
  expect(estimateBand("nghe", 39, 39)).toBe(9); // bỏ một câu lỗi vẫn ra điểm tối đa
  expect([delfPoints(20, 20), delfPoints(11, 20), delfPoints(0, 20)]).toEqual([25, 14, 0]);
});

test("cách viết số khác nhau vẫn đúng, số khác nhau thì sai", () => {
  const same = (a: string, b: string) => normalize(a) === normalize(b);
  expect([same("7.30", "7:30"), same("£1,500", "1500"), same("8 h 30", "8\u00a0h\u00a030")]).toEqual([true, true, true]);
  expect([same("7.30", "7.13"), same("15", "50"), same("3.5", "35")]).toEqual([false, false, false]);
});

test("một lượt làm: bỏ câu lỗi khỏi điểm, đề đã gỡ thì bỏ qua", () => {
  const answers = Object.fromEntries(Object.entries(KEY).map(([n, k]) => [n, k.accept[0]]));
  const row = { id: 1, test_id: "r1", part: null, answers: { ...answers, 8: "sai" }, minutes: 60, created_at: "" };
  expect(scoreAttempt(row, new Set())).toMatchObject({ correct: 39, band: 9 });
  const dropped = scoreAttempt(row, new Set([droppedItem("r1", 8), droppedItem("l1", 9)]))!;
  expect([dropped.correct, dropped.marks.length]).toEqual([39, 39]);
  expect(scoreAttempt({ ...row, test_id: "da-go" }, new Set())).toBeNull();
  expect(scoreAttempt({ ...row, part: 1 }, new Set())!.band).toBeNull();
  expect(attemptTitle(L1, 2)).toContain("phần 2");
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
  const choice = R1.parts[2].groups[0];
  expect(answerText(choice, 27, "B")).toBe("B: gives students a misleading sense of progress.");
  expect(questionText(R1.parts[1].groups[1], 23)).toMatch(/^As \(22\) .* into the _____ and/);
});

test("số câu cần đúng khớp với bảng quy đổi band", () => {
  expect([correctFor("doc", 7.5, 40), correctFor("nghe", 7.5, 40), correctFor("doc", 7.5, 13), correctFor("nghe", 7.5, 10)]).toEqual([33, 32, 11, 8]);
  for (const section of ["doc", "nghe"] as const) for (const total of [20, 39, 40]) for (const band of [6, 6.5, 7, 7.5, 8]) {
    const need = correctFor(section, band, total);
    expect(estimateBand(section, need, total)).toBeGreaterThanOrEqual(band);
    expect(estimateBand(section, need - 1, total)).toBeLessThan(band);
  }
});
