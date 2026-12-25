import type { Line, Timing } from "./quiz/types";

/** Một câu để nghe chép, cắt từ băng của đề. */
export type Sentence = { text: string; at: number; end: number; names: string[] };
export const PER_SET = 8;
const WORDS = [4, 16]; // ngắn hơn thì không có gì để nghe, dài hơn thì thành bài trí nhớ

const tokens = (text: string) =>
  text.normalize("NFC").replace(/[‘’]/g, "'").replace(/[-–—]/g, " ").match(/[\p{L}\p{N}]+(?:['.:,][\p{L}\p{N}]+)*'?/gu) ?? [];
// Số nhỏ viết bằng chữ hay chữ số đều được.
const NUMBERS = {
  en: "zero one two three four five six seven eight nine ten eleven twelve".split(" "),
  fr: "zéro un deux trois quatre cinq six sept huit neuf dix onze douze".split(" "),
};
/** Tiếng Anh bỏ qua dấu nháy (Ive); tiếng Pháp thì l'eau khác leau. */
const plain = (word: string, lang: "en" | "fr") => {
  const base = word.toLowerCase().replaceAll("œ", "oe").replace(/:/g, ".").replace(/^'+|'+$/g, "");
  const number = NUMBERS[lang].indexOf(base);
  return number >= 0 ? String(number) : lang === "en" ? base.replaceAll("'", "") : base;
};
/** Câu đánh vần từng chữ cái: nghe chép không luyện được gì. */
const isSpelling = (words: string[]) => words.filter((word) => /^\p{Lu}$/u.test(word) && word !== "I" && word !== "A").length >= 3;

/** Tên riêng nằm giữa câu, cho biết trước vì không ai đoán được cách viết. */
const namesIn = (text: string) =>
  [...new Set(tokens(text).slice(1).filter((word) => /^\p{Lu}/u.test(word) && !/^I(?:'|$)/.test(word)))];

export function sentencesOf(lines: Line[], pieces: Timing["parts"][number]["pieces"]): Sentence[] {
  const seen = new Set<string>();
  return pieces.flatMap(({ line: index, from, at, end }, i) => {
    const line = lines[index];
    if (!line || !("text" in line) || line.who === "narrator") return [];
    const next = pieces[i + 1];
    const text = line.text.slice(from, next?.line === index ? next.from : undefined).trim();
    const words = tokens(text);
    if (seen.has(text)) return []; // băng DELF phát lại hai lần
    seen.add(text);
    return words.length < WORDS[0] || words.length > WORDS[1] || isSpelling(words) ? [] : [{ text, at, end, names: namesIn(text) }];
  });
}

/** Chia thành lượt; lượt cuối quá ngắn thì nhập vào lượt trước. */
export function setsOf(sentences: Sentence[]): Sentence[][] {
  const sets: Sentence[][] = [];
  for (let i = 0; i < sentences.length; i += PER_SET) sets.push(sentences.slice(i, i + PER_SET));
  if (sets.length > 1 && sets.at(-1)!.length < PER_SET / 2) sets.push([...sets.splice(-2, 1)[0], ...sets.pop()!]);
  return sets;
}

/** Mã lượt trong bảng marks. */
export const setItem = (testId: string, part: number, set: number) => `chep:${testId}:${part}:${set}`;

/** Giá của việc coi b là từ gõ sai của a: đắt hơn sót một từ, trừ khi hai từ mở đầu giống nhau (rate, rates). */
const swapCost = (a: string, b: string) => (a === b ? 0 : a.slice(0, 3) === b.slice(0, 3) ? 1 : 1.25);

export type Checked = { word: string; ok: boolean; given?: string };

/** So từng từ theo thứ tự nghe. given là từ đã gõ vào chỗ đó; không có nghĩa là bỏ sót. extra là từ gõ thừa. */
export function checkDictation(expected: string, given: string, lang: "en" | "fr"): { words: Checked[]; extra: string[]; right: number } {
  const want = tokens(expected), have = tokens(given);
  const wanted = want.map((word) => plain(word, lang)), heard = have.map((word) => plain(word, lang));
  const cost = Array.from({ length: want.length + 1 }, (_, i) => Array.from({ length: have.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= want.length; i++) for (let j = 1; j <= have.length; j++)
    cost[i][j] = Math.min(cost[i - 1][j - 1] + swapCost(wanted[i - 1], heard[j - 1]), cost[i - 1][j] + 1, cost[i][j - 1] + 1);
  const words: Checked[] = [], extra: string[] = [];
  let i = want.length, j = have.length;
  while (i > 0 || j > 0) {
    if (i > 0 && j > 0 && cost[i][j] === cost[i - 1][j - 1] + swapCost(wanted[i - 1], heard[j - 1])) {
      const ok = wanted[--i] === heard[--j];
      words.unshift(ok ? { word: want[i], ok } : { word: want[i], ok, given: have[j] });
    } else if (i > 0 && cost[i][j] === cost[i - 1][j] + 1) words.unshift({ word: want[--i], ok: false });
    else extra.unshift(have[--j]);
  }
  return { words, extra, right: words.filter((word) => word.ok).length };
}
