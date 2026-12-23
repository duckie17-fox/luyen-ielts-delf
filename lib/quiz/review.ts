import { numbersOf, type Group } from "./types";

/** Câu hỏi viết gọn cho trang kết quả. Dạng điền từ chỉ lấy câu văn chứa chỗ trống. */
export function questionText(group: Group, n: number): string {
  if (group.kind === "multi") return group.instruction.split(". ").at(-1)!;
  if (group.kind === "table") {
    const row = group.rows.find((cells) => cells.some((cell) => cell.includes(`{${n}}`)))!;
    return row.join(" | ").replace(`{${n}}`, "_____").replace(/\{(\d+)\}/g, "($1)");
  }
  if (group.kind !== "gap") return group.items.find((item) => item.n === n)!.text;
  const line = group.lines.find((text) => text.includes(`{${n}}`))!;
  const sentence = line.split(/(?<=\.) /).find((text) => text.includes(`{${n}}`))!;
  return sentence.replace(`{${n}}`, "_____").replace(/\{(\d+)\}/g, "($1)");
}

/** Đáp án kèm nội dung lựa chọn, ví dụ "B: gives students a misleading sense of progress." */
export function answerText(group: Group, n: number, value: string): string {
  const options =
    group.kind === "choice" ? group.items.find((item) => item.n === n)!.options
    : "options" in group ? group.options : [];
  const option = options.find(({ key }) => key === value);
  return option ? `${option.key}: ${option.text}` : value;
}

export const rangeOf = (group: Group) => {
  const numbers = numbersOf(group);
  return `${numbers[0]}–${numbers.at(-1)}`;
};
