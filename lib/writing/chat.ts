import { z } from "zod";
import { ONE_BLOCK } from "./correction";
import { CATEGORIES, CRITERION_KEYS, checkFeedback, feedbackSchema, type Feedback } from "./feedback";
import { SYSTEM, userPrompt, type EssayToGrade, type PreviousError } from "./prompt";

/**
 * Chấm và sửa bài qua ứng dụng chat người học đang có (Gemini, Claude), không gọi API.
 * Web gói đề, bài và luật thành một tin nhắn; người học dán câu trả lời về; web đọc phần JSON trong đó.
 */
export const MAX_REPLY = 200_000; // ký tự

export function gradingMessage(id: number, attempt: EssayToGrade, previous: PreviousError[]): string {
  return `${SYSTEM}

# Output
Reply with one JSON object and nothing else. Its first field is "essay_id": ${id}. The other fields follow this JSON Schema exactly:
${JSON.stringify(z.toJSONSchema(feedbackSchema))}
${ONE_BLOCK}

---

${userPrompt(attempt, previous)}`;
}

export class ReplyError extends Error {}

/** Lấy khối JSON bắt đầu bằng trường firstKey trong câu trả lời, có hay không có dấu khối mã đều được. */
export function readJson(reply: string, firstKey: string): Record<string, unknown> {
  const start = [...reply.matchAll(new RegExp(`\\{\\s*"${firstKey}"`, "g"))].at(-1)?.index;
  if (start === undefined)
    throw new ReplyError("Không thấy phần kết quả trong đoạn vừa dán. Chép cả câu trả lời, gồm khối mã có dấu { }, rồi dán lại.");
  const end = reply.lastIndexOf("}");
  const body = reply.slice(start, end + 1);
  for (const text of [body, body.replace(/,(\s*[}\]])/g, "$1")]) {
    try {
      return JSON.parse(text) as Record<string, unknown>;
    } catch { /* thử cách đọc kế tiếp */ }
  }
  throw new ReplyError("Kết quả bị cắt giữa chừng hoặc lỗi dấu ngoặc. Nhắn ứng dụng chat: “Gửi lại toàn bộ JSON trong một khối mã”, rồi dán câu trả lời mới.");
}

// Ứng dụng chat không bị ép theo khuôn như API, nên thiếu trường phụ thì bỏ qua, chỉ giữ chặt band và đoạn trích.
const text = z.string().catch("");
const list = <T extends z.ZodType>(item: T) => z.array(z.unknown()).catch([]).transform((values) =>
  values.flatMap((value) => { const read = item.safeParse(value); return read.success ? [read.data] : []; }));
const strings = list(z.string());
const criterion = z.object({ band: z.coerce.number().min(0).max(9).transform(Math.floor), why: text, next: text });
const wrongPart = {
  quote: z.string().min(1), fix: z.string(),
  category: z.string().transform((value) => (Object.hasOwn(CATEGORIES, value) ? value : "other")).catch("other"),
  why: text, usage: text, examples: strings,
};
const looseFeedback = z.object({
  criteria: z.object({ task: criterion, coherence: criterion, lexis: criterion, grammar: criterion }),
  summary: text, priorities: strings,
  errors: list(z.object({
    ...wrongPart,
    severity: z.enum(["meaning", "frequent", "minor"]).catch("minor"),
    confusable: z.string().nullable().catch(null), from_vietnamese: z.string().nullable().catch(null),
    practice: z.object({ question: z.string(), answer: z.string() }).nullable().catch(null),
  })),
  sentences: list(z.object({ original: z.string(), corrected: z.string(), better: z.string().nullable().catch(null) })),
  vocabulary: list(z.object({
    used: z.string(), alternatives: list(z.object({ text: z.string(), nuance: text })), collocations: strings, avoid_when: text,
  })),
  grammar: z.object({
    stable: strings, missing: strings,
    rewrite: z.object({ original: z.string(), rewritten: z.string(), structure: text }).nullable().catch(null),
  }).catch({ stable: [], missing: [], rewrite: null }),
  upgrade: z.object({ before: z.string(), after: z.string(), why: text, added: z.string().nullable().catch(null) }).nullable().catch(null),
  repeated: list(z.number().int()),
});

export function readGrading(reply: string, id: number, essay: string, previousErrors: number) {
  const json = readJson(reply, "essay_id");
  if (Number(json.essay_id) !== id)
    throw new ReplyError("Kết quả này là của bài khác. Bấm “Chép bài và luật chấm” ở đúng trang này rồi gửi lại.");
  const read = looseFeedback.safeParse(json);
  if (!read.success)
    throw new ReplyError(`Kết quả thiếu điểm của ${CRITERION_KEYS.length} tiêu chí. Nhắn ứng dụng chat gửi lại đủ JSON rồi dán lại.`);
  const checked = checkFeedback(read.data as unknown as Feedback, essay, previousErrors);
  if (checked.rows.length === 0 && read.data.errors.length > 0)
    throw new ReplyError("Các lỗi được trích không có trong bài này. Bấm “Chép bài và luật chấm” rồi gửi lại trong một cuộc trò chuyện mới.");
  return checked;
}

export type NewError = {
  sentence: string; quote: string; fix: string; category: string; why: string; usage?: string; examples?: string[];
};
const looseErrors = list(z.object({ sentence: text, ...wrongPart }));

export function readErrors(reply: string): NewError[] {
  return looseErrors.parse(readJson(reply, "errors").errors);
}
