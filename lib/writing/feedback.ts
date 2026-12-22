import { z } from "zod";
import { locate, sentenceAt } from "./text";

export const CRITERIA = {
  task: "Trả lời đề",
  coherence: "Mạch lạc và liên kết",
  lexis: "Từ vựng",
  grammar: "Ngữ pháp",
} as const;
export type Criterion = keyof typeof CRITERIA;
export const CRITERION_KEYS = Object.keys(CRITERIA) as Criterion[];

export const CATEGORIES = {
  article: "Mạo từ",
  preposition: "Giới từ",
  agreement: "Hòa hợp chủ ngữ và động từ",
  tense: "Thì của động từ",
  plural: "Số ít, số nhiều",
  word_form: "Dạng từ",
  collocation: "Kết hợp từ",
  word_choice: "Chọn từ",
  structure: "Cấu trúc câu",
  punctuation: "Dấu câu",
  spelling: "Chính tả",
  cohesion: "Liên kết ý",
  register: "Văn phong",
  logic: "Lập luận, số liệu",
} as const;
export type Category = keyof typeof CATEGORIES;
export const categoryName = (value: string) =>
  Object.hasOwn(CATEGORIES, value) ? CATEGORIES[value as Category] : "Lỗi khác";

export const SEVERITIES = { meaning: "Sai nghĩa", frequent: "Lặp nhiều", minor: "Nhỏ" } as const;

const criterion = z.object({ band: z.number().int(), why: z.string(), next: z.string() });
const practice = z.object({ question: z.string(), answer: z.string() });

const errorCard = z.object({
  quote: z.string(),
  fix: z.string(),
  category: z.enum(Object.keys(CATEGORIES) as [Category, ...Category[]]),
  severity: z.enum(["meaning", "frequent", "minor"]),
  why: z.string(),
  usage: z.string(),
  examples: z.array(z.string()),
  confusable: z.string().nullable(),
  from_vietnamese: z.string().nullable(),
  practice,
});

export const feedbackSchema = z.object({
  criteria: z.object({ task: criterion, coherence: criterion, lexis: criterion, grammar: criterion }),
  summary: z.string(),
  priorities: z.array(z.string()),
  errors: z.array(errorCard),
  sentences: z.array(z.object({ original: z.string(), corrected: z.string(), better: z.string().nullable() })),
  vocabulary: z.array(
    z.object({
      used: z.string(),
      alternatives: z.array(z.object({ text: z.string(), nuance: z.string() })),
      collocations: z.array(z.string()),
      avoid_when: z.string(),
    }),
  ),
  grammar: z.object({
    stable: z.array(z.string()),
    missing: z.array(z.string()),
    rewrite: z.object({ original: z.string(), rewritten: z.string(), structure: z.string() }).nullable(),
  }),
  upgrade: z.object({ before: z.string(), after: z.string(), why: z.string(), added: z.string().nullable() }).nullable(),
  repeated: z.array(z.number().int()),
});
export type Feedback = z.infer<typeof feedbackSchema>;
export type ErrorCard = z.infer<typeof errorCard>;
/** Phần của thẻ lỗi lưu trong cột errors.detail. */
export type ErrorDetail = Omit<ErrorCard, "quote" | "fix" | "category" | "severity">;

/** Đang có một lượt chấm chạy. 6 phút khớp với claim_grading trong database. */
export const isGrading = (startedAt: string | null) =>
  startedAt !== null && Date.now() - Date.parse(startedAt) < 6 * 60_000;

/** Trung bình 4 tiêu chí, làm tròn XUỐNG nửa band để không báo cao hơn thực tế. */
export const overallBand = (criteria: Feedback["criteria"]) =>
  Math.floor((CRITERION_KEYS.reduce((sum, key) => sum + criteria[key].band, 0) / 4) * 2) / 2;

/**
 * Lọc kết quả AI trước khi hiện: đoạn trích phải có thật trong bài, bản sửa phải khác bản gốc.
 * Thẻ không đạt thì bỏ, không đoán.
 */
export function checkFeedback(raw: Feedback, essay: string, previousErrors: number) {
  const bands = CRITERION_KEYS.map((key) => raw.criteria[key].band);
  if (bands.some((band) => band < 0 || band > 9)) throw new Error("Band ngoài khoảng 0 đến 9");

  let dropped = 0;
  const real = (quote: string) => {
    const found = locate(essay, quote);
    if (!found) dropped++;
    return found;
  };

  const errors = raw.errors
    .flatMap((error) => {
      const place = real(error.quote);
      if (!place || place.quote.trim() === error.fix.trim()) return [];
      return [{ ...error, quote: place.quote, start: place.start, sentence: sentenceAt(essay, place.start, place.end) }];
    })
    .sort((a, b) => a.start - b.start)
    .map(({ start, ...error }) => (void start, error));

  const { rewrite } = raw.grammar;
  const feedback: Feedback = {
    ...raw,
    priorities: raw.priorities.slice(0, 3),
    errors: errors.map(({ sentence, ...error }) => (void sentence, error)),
    sentences: raw.sentences.filter((s) => real(s.original) && s.original.trim() !== s.corrected.trim()),
    vocabulary: raw.vocabulary.filter((card) => card.alternatives.length > 0 && real(card.used)),
    grammar: { ...raw.grammar, rewrite: rewrite && real(rewrite.original) ? rewrite : null },
    upgrade: raw.upgrade && real(raw.upgrade.before) ? raw.upgrade : null,
    repeated: [...new Set(raw.repeated)].filter((n) => n >= 1 && n <= previousErrors),
  };
  const rows = errors.map(({ quote, fix, category, severity, sentence, ...detail }, position) => ({
    position, category, severity, quote, fix, sentence, detail,
  }));
  return { feedback, rows, band: overallBand(raw.criteria), dropped };
}
