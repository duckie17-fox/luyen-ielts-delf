export const countWords = (text: string) =>
  text.match(/[\p{L}\p{N}]+(?:['’.,-][\p{L}\p{N}]+)*/gu)?.length ?? 0;

/** Dấu nháy cong và khoảng trắng lạ về dạng thường, GIỮ NGUYÊN độ dài để vị trí vẫn đúng. */
const plain = (text: string) =>
  text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[\u00a0\n\t]/g, " ");

/** Tìm đoạn trích trong bài, trả lại đúng nguyên văn của bài. null nếu không có thật. */
export function locate(text: string, quote: string): { start: number; end: number; quote: string } | null {
  const needle = plain(quote.trim());
  if (!needle) return null;
  const haystack = plain(text);
  const isWord = (char: string | undefined) => char !== undefined && /[\p{L}\p{N}]/u.test(char);
  for (let start = haystack.indexOf(needle); start >= 0; start = haystack.indexOf(needle, start + 1)) {
    const end = start + needle.length;
    // "a" không được khớp vào giữa chữ "many".
    const cutsWord =
      (isWord(needle[0]) && isWord(haystack[start - 1])) || (isWord(needle.at(-1)) && isWord(haystack[end]));
    if (!cutsWord) return { start, end, quote: text.slice(start, end) };
  }
  return null;
}

/** Câu chứa đoạn [start, end). */
export function sentenceAt(text: string, start: number, end: number): string {
  let from = start;
  while (from > 0 && !/[.!?\n]/.test(text[from - 1])) from--;
  let to = end;
  while (to < text.length && !/[.!?\n]/.test(text[to - 1]) && text[to] !== "\n") to++;
  return text.slice(from, to).trim();
}

export const sameAnswer = (a: string, b: string) => {
  const normal = (value: string) =>
    plain(value.normalize("NFC")).toLowerCase().replaceAll("œ", "oe").replace(/\s+/g, " ").replace(/[.!?\s]+$/, "").trim();
  return normal(a) === normal(b);
};
