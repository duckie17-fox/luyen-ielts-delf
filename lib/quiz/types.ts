export type Option = { key: string; text: string };
type Item = { n: number; text: string };
type Point = [number, number];

/** Hình trên bản đồ, khung 640 x 420. */
export type Shape =
  | { rect: [number, number, number, number]; text?: string }
  | { water: [number, number, number, number]; text?: string }
  | { path: Point[] }
  | { label: Point; text: string }
  | { key: Point; text: string }
  | { north: Point };

/** number: ngoài số từ tối đa, được thêm một con số. */
type Limit = { limit: number; number?: boolean };

export type Group = { instruction: string } & (
  | { kind: "tfng" | "ynng"; items: Item[] }
  | { kind: "headings" | "match"; options: Option[]; items: Item[] }
  | { kind: "choice"; items: (Item & { options: Option[] })[] }
  | { kind: "multi"; numbers: number[]; options: Option[] }
  /** Trong lines, {8} là ô trống của câu 8, **chữ** là tiêu đề nhỏ. flow: các dòng là bước của một quy trình. */
  | ({ kind: "gap"; title: string; lines: string[]; flow?: boolean } & Limit)
  | ({ kind: "table"; title: string; head: string[]; rows: string[][] } & Limit)
  | { kind: "map"; items: Item[]; letters: string[]; figure: Shape[] }
);
export type Kind = Group["kind"];

export type Part = {
  title: string; topic: string; paragraphs: { label?: string; text: string }[]; groups: Group[];
};
export type TestContent = { id: string; title: string; parts: Part[] };

export type Key = { accept: string[]; evidence: string | null; why: string };
export type AnswerKey = Record<string, Key>;
/** Câu trả lời theo số câu. Dạng chọn hai đáp án lưu mỗi chữ cái ở một số câu. */
export type Answers = Record<string, string>;

/** Lời thoại đề nghe, chỉ mở sau khi nộp bài. repeat: phát lại mọi lời thoại kể từ câu dẫn gần nhất. */
export type Line = { who: string; text: string; say?: string } | { pause: number } | { repeat: true };
export type Script = {
  lang?: "en" | "fr"; speed?: number; parts: { voices: Record<string, string>; lines: Line[] }[];
};
/** Giờ của từng câu trong file âm thanh, do scripts/audio/make.py tạo. from: vị trí của câu trong lượt nói. */
export type Timing = { parts: { seconds: number; pieces: { line: number; from: number; at: number; end: number }[] }[] };

export const KIND_NAMES: Record<Kind, string> = {
  tfng: "True / False / Not Given",
  ynng: "Yes / No / Not Given",
  headings: "Chọn tiêu đề đoạn",
  match: "Nối thông tin",
  choice: "Trắc nghiệm",
  multi: "Chọn hai đáp án",
  gap: "Điền từ",
  table: "Điền bảng",
  map: "Bản đồ",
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

const gapsIn = (lines: string[]) => lines.flatMap((line) => [...line.matchAll(GAP)].map((m) => Number(m[1])));

export function numbersOf(group: Group): number[] {
  if (group.kind === "multi") return group.numbers;
  if (group.kind === "gap") return gapsIn(group.lines);
  if (group.kind === "table") return gapsIn(group.rows.flat());
  return group.items.map((item) => item.n);
}
export const partNumbers = (part: Part) => part.groups.flatMap(numbersOf);
