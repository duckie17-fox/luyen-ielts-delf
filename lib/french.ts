import type { Attempt } from "./quiz/attempts";
import { topicStatus, type ResultRow } from "./grammar/progress";
import { topicsOf } from "./grammar/topics";
import { LESSONS, lessonItem } from "./lesson-list";
import type { Mark } from "./marks";
import { quizUrl, quizzesOf } from "./quiz/tests";

export const LEVELS = ["A1", "A2", "B1", "B2"] as const;
export type Level = (typeof LEVELS)[number];
/** Cấp đã có nội dung trên web. */
export const READY = ["A1", "A2"] as const satisfies readonly Level[];
export type ReadyLevel = (typeof READY)[number];

type Step = { title: string; href: string; minutes: number; done: boolean };
export type LevelSteps = { lessons: Step[]; grammar: Step[]; shorts: Step[] };

/** Mọi bước của một cấp, trừ thẻ từ và đề đủ bốn phần. */
export function levelSteps(level: ReadyLevel, attempts: Attempt[], results: ResultRow[], marks: Map<string, Mark>): LevelSteps {
  const status = topicStatus(results, "fr");
  return {
    lessons: LESSONS.filter((lesson) => "level" in lesson && lesson.level === level).map(({ slug, title, minutes }) => ({
      title, minutes, href: `/bai-hoc/${slug}`, done: marks.get(lessonItem(slug))?.done ?? false,
    })),
    grammar: topicsOf("fr").filter((topic) => topic.level === level).map(({ id, title }) => ({
      title, minutes: 15, href: `/ngu-phap/${id}`, done: ["passed", "known"].includes(status.get(id)!.state),
    })),
    shorts: quizzesOf("delf", "short").filter((test) => test.level === level).flatMap((test) => test.parts.map((part, i) => ({
      title: `${test.audio ? "Nghe" : "Đọc"} ${i + 1}: ${part.title}`, minutes: 10, href: quizUrl(test, i + 1, test.audio),
      done: attempts.some((a) => a.test_id === test.id && (a.part === null || a.part === i + 1)),
    }))),
  };
}

/** Bài tiếng Pháp tiếp theo: nhóm nào đi chậm nhất thì học trước, xong cấp này mới sang cấp sau. */
export function nextFrench(attempts: Attempt[], results: ResultRow[], marks: Map<string, Mark>) {
  for (const level of READY) {
    const groups = Object.values(levelSteps(level, attempts, results, marks)).filter((steps: Step[]) => steps.some((step) => !step.done));
    if (groups.length === 0) continue;
    const share = (steps: Step[]) => steps.filter((step) => step.done).length / steps.length;
    const { title, href, minutes } = groups.reduce((top, steps) => (share(steps) < share(top) ? steps : top)).find((step) => !step.done)!;
    return { title: `Tiếng Pháp: ${title}`, href, minutes };
  }
  return { title: "Tiếng Pháp: làm lại đề DELF A2", href: "/delf?cap=A2", minutes: 30 };
}
