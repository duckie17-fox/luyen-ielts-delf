import type { Metadata } from "next";
import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { LESSONS, lessonItem } from "@/lib/lesson-list";
import { readMarks } from "@/lib/marks";
import { Head } from "../head";

export const metadata: Metadata = { title: "Bài giảng IELTS" };

const GROUPS = [
  { title: "Nghe và Đọc", slugs: /^(listening|reading|true-false|headings)/ },
  { title: "Viết và Nói", slugs: /^(writing|task-|speaking)/ },
  { title: "Từ vựng và ngày thi", slugs: /^(vocabulary|exam-day)/ },
];

export default async function LessonsPage() {
  const { supabase } = await requireSession();
  const marks = await readMarks(supabase);
  const lessons = LESSONS.filter((lesson) => lesson.lang === "en");
  const done = lessons.filter((lesson) => marks.get(lessonItem(lesson.slug))?.done).length;
  return (
    <>
      <Head title="Bài giảng IELTS" lead={<>Đã học {done}/{lessons.length} bài. Bài tiếng Pháp nằm ở <Link href="/delf">Lộ trình DELF</Link>.</>} />
      <div className="columns">
        {GROUPS.map(({ title, slugs }) => (
          <section className="section sheet" key={title}>
            <h2>{title}</h2>
            <ul className="rows">
              {lessons.filter((lesson) => slugs.test(lesson.slug)).map((lesson) => (
                <li key={lesson.slug}>
                  <Link href={`/bai-hoc/${lesson.slug}`}>{lesson.title}</Link>
                  <span className={marks.get(lessonItem(lesson.slug))?.done ? "state done" : "state"}>{marks.get(lessonItem(lesson.slug))?.done ? "✓ đã học" : `${lesson.minutes} phút`}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </>
  );
}
