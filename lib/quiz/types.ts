export type Option = { key: string; text: string };
type Item = { n: number; text: string };

export type Group = { instruction: string } & (
  | { kind: "tfng" | "ynng"; items: Item[] }
  | { kind: "headings" | "match"; options: Option[]; items: Item[] }
  | { kind: "choice"; items: (Item & { options: Option[] })[] }
  | { kind: "multi"; numbers: number[]; options: Option[] }
  /** Trong lines, {8} là ô trống của câu 8, **chữ** là tiêu đề nhỏ. */
  | { kind: "gap"; limit: number; title: string; lines: string[] }
);
export type Kind = Group["kind"];

export type Part = {
  title: string; topic: string; paragraphs: { label?: string; text: string }[]; groups: Group[];
};
export type Test = { id: string; title: string; parts: Part[] };

export type Key = { accept: string[]; evidence: string | null; why: string };
export type AnswerKey = Record<string, Key>;
/** Câu trả lời theo số câu. Dạng chọn hai đáp án lưu mỗi chữ cái ở một số câu. */
export type Answers = Record<string, string>;

export const KIND_NAMES: Record<Kind, string> = {
  tfng: "True / False / Not Given",
  ynng: "Yes / No / Not Given",
  headings: "Chọn tiêu đề đoạn",
  match: "Nối thông tin",
  choice: "Trắc nghiệm",
  multi: "Chọn hai đáp án",
  gap: "Điền từ",
};

export const VERDICTS = {
  tfng: ["TRUE", "FALSE", "NOT GIVEN"],
  ynng: ["YES", "NO", "NOT GIVEN"],
} as const;

const GAP = /\{(\d+)\}/g;
export const splitGaps = (line: string) =>
  line.split(/(\{\d+\})/).filter(Boolean).map((piece) => {
    const match = /^\{(\d+)\}$/.exec(piece);
    return match ? Number(match[1]) : piece;
  });

export function numbersOf(group: Group): number[] {
  if (group.kind === "multi") return group.numbers;
  if (group.kind === "gap") return group.lines.flatMap((line) => [...line.matchAll(GAP)].map((m) => Number(m[1])));
  return group.items.map((item) => item.n);
}
export const partNumbers = (part: Part) => part.groups.flatMap(numbersOf);
