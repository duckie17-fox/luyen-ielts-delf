import { expect, test } from "vitest";
import { usageOf } from "../lib/claude";
import { nextReview } from "../lib/review";
import { checkFeedback, overallBand, type Feedback } from "../lib/writing/feedback";
import { PROMPTS } from "../lib/writing/prompts";
import { countWords, locate, sameAnswer, sentenceAt } from "../lib/writing/text";

const ESSAY = "Nowadays, many people is working from home. This bring many benefit.\n\nIt’s a big change, but teams talk less.";

const card = (quote: string, fix: string): Feedback["errors"][number] => ({
  quote, fix, category: "agreement", severity: "frequent", why: "w", usage: "u", examples: ["a", "b"],
  confusable: null, from_vietnamese: null, practice: { question: "q", answer: "a" },
});
const band = (value: number) => ({ band: value, why: "", next: "" });
const feedback = (patch: Partial<Feedback> = {}): Feedback => ({
  criteria: { task: band(7), coherence: band(6), lexis: band(6), grammar: band(6) },
  summary: "", priorities: ["1", "2", "3", "4"], errors: [], sentences: [], vocabulary: [],
  grammar: { stable: [], missing: [], rewrite: null }, upgrade: null, repeated: [], ...patch,
});

test("đếm từ như bài thi: từ ghép và số thập phân là một từ", () => {
  expect(countWords("It's a well-known fact that 3.5 per cent don’t agree.")).toBe(10);
  expect(countWords("  ")).toBe(0);
});

test("tìm đoạn trích: khác kiểu nháy vẫn khớp, không khớp giữa chữ, không có thì null", () => {
  expect(locate(ESSAY, "It's a")?.quote).toBe("It’s a");
  expect(locate("many a man", "a")?.start).toBe(5);
  expect(locate(ESSAY, "people are")).toBeNull();
  expect(locate(ESSAY, " ")).toBeNull();
});

test("lấy đúng câu chứa lỗi", () => {
  const { start, end } = locate(ESSAY, "This bring")!;
  expect(sentenceAt(ESSAY, start, end)).toBe("This bring many benefit.");
  const last = locate(ESSAY, "teams talk")!;
  expect(sentenceAt(ESSAY, last.start, last.end)).toBe("It’s a big change, but teams talk less.");
});

test("so đáp án bỏ qua hoa thường, khoảng trắng, kiểu nháy, dấu chấm cuối", () => {
  expect(sameAnswer(" People  ARE ", "people are.")).toBe(true);
  expect(sameAnswer("people is", "people are")).toBe(false);
});

test("bỏ thẻ trích sai nguyên văn và thẻ không sửa gì; lỗi xếp theo thứ tự trong bài", () => {
  const { feedback: clean, rows, dropped } = checkFeedback(
    feedback({
      errors: [card("This bring", "This brings"), card("people is", "people are"), card("không có thật", "x"), card("teams", "teams")],
      upgrade: { before: "bịa", after: "", why: "", added: null },
      repeated: [1, 1, 5, 0],
    }),
    ESSAY, 2,
  );
  expect(clean.errors.map((e) => e.quote)).toEqual(["people is", "This bring"]);
  expect(rows.map((r) => [r.position, r.sentence])).toEqual([
    [0, "Nowadays, many people is working from home."], [1, "This bring many benefit."],
  ]);
  expect(rows[0].detail).toEqual({
    why: "w", usage: "u", examples: ["a", "b"], confusable: null, from_vietnamese: null, practice: { question: "q", answer: "a" },
  });
  expect(clean.upgrade).toBeNull();
  expect(clean.repeated).toEqual([1]);
  expect(clean.priorities).toHaveLength(3);
  expect(dropped).toBe(2);
});

test("band làm tròn xuống nửa điểm; band vô lý thì từ chối", () => {
  expect(overallBand(feedback().criteria)).toBe(6); // trung bình 6,25
  expect(overallBand({ task: band(7), coherence: band(7), lexis: band(6), grammar: band(6) })).toBe(6.5);
  expect(() => checkFeedback(feedback({ criteria: { ...feedback().criteria, task: band(70) } }), ESSAY, 0)).toThrow("Band");
});

test("ôn cách quãng 1, 3, 7, 21, 60 ngày; sai thì về đầu", () => {
  let box = 0;
  const due = [];
  for (let i = 0; i < 6; i++) {
    const next = nextReview(box, true, "2026-12-31");
    box = next.box;
    due.push(next.due_on);
  }
  expect(due).toEqual(["2027-01-01", "2027-01-03", "2027-01-07", "2027-01-21", "2027-03-01", "2027-03-01"]);
  expect(nextReview(5, false, "2026-12-31")).toEqual({ box: 0, due_on: "2027-01-01" });
});

test("đề có id riêng, số liệu biểu đồ đủ cột và vẽ được", () => {
  expect(new Set(PROMPTS.map((p) => p.id)).size).toBe(PROMPTS.length);
  for (const { task, figure } of PROMPTS) {
    expect(Boolean(figure)).toBe(task === 1);
    if (!figure || figure.kind === "process") continue;
    for (const s of figure.series) expect(s.values).toHaveLength(figure.categories.length);
    if (figure.kind !== "table") expect(figure.series.length).toBeLessThanOrEqual(3);
  }
});

test("tính tiền theo từng lượt, model lạ tính giá cao nhất", () => {
  const run = (type: string, model: string | null) =>
    ({ type, model, input_tokens: 1000, output_tokens: 1000, cache_creation_input_tokens: 0, cache_read_input_tokens: 0 });
  const usage = (iterations: unknown) =>
    ({ model: "claude-opus-5-6", usage: { ...run("message", null), iterations } }) as unknown as Parameters<typeof usageOf>[0];
  expect(usageOf(usage(null)).costUsd).toBeCloseTo(0.024);
  const both = usageOf(usage([run("message", "claude-opus-5-6"), run("fallback_message", "claude-opus-4-8")]));
  expect(both).toMatchObject({ inputTokens: 2000, outputTokens: 2000 });
  expect(both.costUsd).toBeCloseTo(0.054);
  expect(usageOf(usage([run("fallback_message", "model-moi")])).costUsd).toBeCloseTo(0.06);
});
