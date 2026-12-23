import type { Part } from "@/lib/quiz/types";

export function PassageHeading({ part, number }: { part: Part; number: number | null }) {
  return <h2>{number !== null && `Bài ${number}: `}<span lang="en">{part.title}</span></h2>;
}

export function LimitNote({ limit }: { limit: number }) {
  return <p className="muted">Tối đa {limit} từ mỗi chỗ trống, chép đúng như trong bài.</p>;
}
