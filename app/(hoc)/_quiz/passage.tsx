import type { Part } from "@/lib/quiz/types";

export function PassageHeading({ part, label, lang }: { part: Part; label: string; lang: string }) {
  return <h2>{label}: <span lang={lang}>{part.title}</span></h2>;
}

export function LimitNote({ limit, number, audio }: { limit: number; number?: boolean; audio: boolean }) {
  return (
    <p className="muted">
      Tối đa {limit} từ{number && " và/hoặc một con số"} mỗi chỗ trống, {audio ? "viết đúng chính tả" : "chép đúng như trong bài"}.
    </p>
  );
}
