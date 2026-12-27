import { numbersOf, type AnswerKey, type Answers, type Kind, type Part } from "./types";

/**
 * Bỏ khác biệt không tính điểm: hoa thường, khoảng trắng, kiểu nháy, dấu chấm phẩy ở hai đầu,
 * và cách viết số (7.30 và 07:30, 9.15am và 9:15 a.m., 1,500 và 1500, £45 và 45, số điện thoại cách kiểu nào cũng được).
 */
export const normalize = (text: string) =>
  text.normalize("NFC").toLowerCase().replace(/[‘’]/g, "'").replace(/[\u00a0\u202f\s]+/g, " ")
    .replace(/^[\s.,;:"“”£$€]+|[\s.,;:"“”€]+$/g, "")
    .replace(/^[\d -]{8,}$/, (number) => number.replace(/[ -]/g, ""))
    .replace(/(\d) ?([ap])\.? ?m$/, "$1 $2m")
    .replace(/(\d),(?=\d{3}\b)/g, "$1").replace(/(\d)[.:](?=\d\d\b)/g, "$1:")
    .replace(/^0(?=\d:\d\d\b)/, "");

export type Marked = { n: number; kind: Kind; given: string; correct: boolean };

export function markParts(parts: Part[], key: AnswerKey, answers: Answers): Marked[] {
  return parts.flatMap((part) => part.groups.flatMap((group): Marked[] => {
    const numbers = numbersOf(group);
    if (group.kind === "multi") {
      // Không tính thứ tự: mỗi chữ cái đúng được một điểm, chọn trùng chỉ tính một lần.
      const right = new Set(numbers.flatMap((n) => key[n].accept));
      return numbers.map((n) => {
        const given = answers[n] ?? "";
        return { n, kind: group.kind, given, correct: right.delete(given) };
      });
    }
    return numbers.map((n) => {
      const given = answers[n] ?? "";
      return { n, kind: group.kind, given, correct: key[n].accept.some((a) => normalize(a) === normalize(given)) };
    });
  }));
}

export const countCorrect = (marks: Marked[]) => marks.filter((mark) => mark.correct).length;

// Bảng quy đổi gần đúng cho đề Academic; mốc thật thay đổi theo từng đề.
const BANDS: Record<"doc" | "nghe", [number, number][]> = {
  doc: [
    [39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4],
    [8, 3.5], [6, 3], [4, 2.5],
  ],
  nghe: [
    [39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [11, 4],
    [8, 3.5], [6, 3], [4, 2.5],
  ],
};

/**
 * Band ước lượng, chỉ có nghĩa khi làm đủ đề 40 câu, hoặc test đầu vào 20 câu (tính gấp đôi).
 * Đã bỏ vài câu lỗi khỏi bài thì tính theo tỉ lệ trên số câu còn lại.
 */
export function estimateBand(section: "doc" | "nghe", correct: number, total: number): number | null {
  if (total < 15) return null;
  const scaled = Math.round((correct / total) * 40);
  return BANDS[section].find(([least]) => scaled >= least)?.[1] ?? 2;
}

/** Số câu đúng ít nhất để đạt một band. Với phần lẻ thì đây là nhịp cần giữ, vì band chỉ tính trên cả đề. */
export function correctFor(section: "doc" | "nghe", band: number, total: number): number {
  const least = BANDS[section].findLast(([, value]) => value >= band)![0];
  let correct = 0;
  while (Math.round((correct / total) * 40) < least) correct++;
  return correct;
}

/** Mức của từng phần so với các phần khác trong cùng đề. Chưa so với đề thật nên không gắn với band. */
export const PART_LEVELS = { doc: ["dễ", "vừa", "khó"], nghe: ["dễ", "vừa", "khó", "khó"] } as const;

/** Điểm một phần DELF trên thang 25, làm tròn tới 0,5. Dưới 5 là bị loại dù tổng đủ 50. */
export const delfPoints = (correct: number, total: number) => (total === 0 ? 0 : Math.round((correct / total) * 50) / 2);

/** Chỉ giữ câu trả lời của các câu có trong bài, dạng chữ, không quá dài. */
export function cleanAnswers(numbers: number[], input: unknown): Answers {
  const source = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const result: Answers = {};
  for (const n of numbers) {
    const value = source[n];
    if (typeof value === "string" && value.trim()) result[n] = value.trim().slice(0, 80);
  }
  return result;
}

export function accuracyByKind(marks: Marked[]) {
  const table = new Map<Kind, { correct: number; total: number }>();
  for (const { kind, correct } of marks) {
    const row = table.get(kind) ?? { correct: 0, total: 0 };
    table.set(kind, { correct: row.correct + Number(correct), total: row.total + 1 });
  }
  return [...table].map(([kind, row]) => ({ kind, ...row })).sort((a, b) => a.correct / a.total - b.correct / b.total);
}

/** Cắt đoạn văn tại các dẫn chứng để tô nền, mỗi mẩu kèm số câu dùng nó. */
export function markEvidence(text: string, numbers: number[], key: AnswerKey) {
  const spans = numbers.flatMap((n) => {
    const quote = key[n].evidence;
    const start = quote ? text.indexOf(quote) : -1;
    return start < 0 ? [] : [{ n, start, end: start + quote!.length }];
  });
  const cuts = [...new Set([0, text.length, ...spans.flatMap((s) => [s.start, s.end])])].sort((a, b) => a - b);
  return cuts.slice(0, -1).map((start, i) => ({
    text: text.slice(start, cuts[i + 1]),
    numbers: spans.filter((s) => s.start <= start && s.end >= cuts[i + 1]).map((s) => s.n),
    first: spans.filter((s) => s.start === start).map((s) => s.n),
  }));
}
