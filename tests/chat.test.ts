import { expect, test } from "vitest";
import { gradingMessage, readErrors, readGrading, ReplyError } from "../lib/writing/chat";
import { correctionMessage } from "../lib/writing/correction";
import { encodeWav, splitForUpload } from "../lib/wav";

const ESSAY = "Nowadays, many people is working from home. This bring many benefit.";
const band = (value: unknown) => ({ band: value, why: "w", next: "n" });
const reply = (patch: object = {}) => JSON.stringify({
  essay_id: 7,
  criteria: { task: band(7), coherence: band(6), lexis: band("6"), grammar: band(6.5) },
  summary: "Ổn", priorities: ["a", "b", "c"],
  errors: [
    { quote: "people is", fix: "people are", category: "agreement", severity: "meaning", why: "Chủ ngữ số nhiều", usage: "people + are", examples: ["People are kind."] },
    { quote: "bịa ra", fix: "x", category: "agreement", why: "" },
    { fix: "thiếu quote" },
  ],
  ...patch,
});

test("tin nhắn chấm có mã bài, khuôn JSON, đề và bài viết", () => {
  const message = gradingMessage(7, { task: 2, prompt: "Discuss.", figure: null, essay: ESSAY, words: 11 }, []);
  expect(message).toContain('"essay_id": 7');
  expect(message).toContain('"from_vietnamese"');
  expect(message).toContain(ESSAY);
  expect(message.length).toBeLessThan(20_000);
});

test("đọc được câu trả lời có lời dẫn, khối mã, dấu phẩy thừa và thiếu trường phụ", () => {
  const text = `Đây là kết quả {nháp}:\n\`\`\`json\n${reply().replace(/}$/, ",}")}\n\`\`\`\nChúc anh học tốt!`;
  const { feedback, rows, band: total } = readGrading(text, 7, ESSAY, 0);
  expect(total).toBe(6); // 7, 6, 6, 6: band lẻ của một tiêu chí bị làm tròn xuống
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ quote: "people is", fix: "people are", severity: "meaning", sentence: "Nowadays, many people is working from home." });
  expect(feedback.grammar).toEqual({ stable: [], missing: [], rewrite: null });
  expect(feedback.vocabulary).toEqual([]);
});

test("báo rõ khi dán nhầm, dán thiếu hoặc kết quả của bài khác", () => {
  const read = (text: string, essay = ESSAY) => () => readGrading(text, 7, essay, 0);
  expect(read("Bài viết của anh khá tốt.")).toThrow(ReplyError);
  expect(read(reply().slice(0, -60))).toThrow(/cắt giữa chừng/);
  expect(read(reply({ essay_id: 8 }))).toThrow(/bài khác/);
  expect(read(reply({ criteria: { task: band(7) } }))).toThrow(/thiếu điểm/);
  expect(read(reply({ criteria: { task: band(12), coherence: band(6), lexis: band(6), grammar: band(6) } }))).toThrow(/thiếu điểm/);
  expect(read(reply(), "A completely different essay.")).toThrow(/không có trong bài/);
});

test("lời nhờ sửa: bài viết kèm bài, bài nói nhắc tới file ghi âm", () => {
  const written = correctionMessage({ lang: "fr", exam: "DELF A1 writing", tasks: ["Écrivez."], texts: ["Je suis allé"] });
  expect(written).toContain("<answer>\nJe suis allé\n</answer>");
  expect(correctionMessage({ lang: "en", exam: "IELTS Speaking", tasks: ["Do you work?"] })).toContain("attached audio");
});

test("lấy lỗi từ nhận xét, loại lỗi lạ thành lỗi khác", () => {
  const errors = readErrors(`Nhận xét dài.\n{"errors":[{"sentence":"Je suis 20 ans.","quote":"suis","fix":"ai","category":"verb","why":"Tuổi dùng avoir"},{"quote":""}]}`);
  expect(errors).toEqual([{ sentence: "Je suis 20 ans.", quote: "suis", fix: "ai", category: "other", why: "Tuổi dùng avoir", usage: "", examples: [] }]);
  expect(readErrors('{"errors":[]}')).toEqual([]);
});

test("file WAV đúng độ dài và bản ghi dài được chia dưới 10 phút", async () => {
  const wav = encodeWav([new Float32Array(100).fill(2), new Float32Array(50)], 1000, 0.1);
  const view = new DataView(await wav.arrayBuffer());
  expect(view.byteLength).toBe(44 + (100 + 100 + 50 + 100) * 2);
  expect(view.getUint32(40, true)).toBe(view.byteLength - 44);
  expect(view.getInt16(44, true)).toBe(0x7fff);
  expect(splitForUpload([{ seconds: 300 }, { seconds: 200 }, { seconds: 200 }]).map((file) => file.length)).toEqual([2, 1]);
  expect(splitForUpload([])).toEqual([]);
});
