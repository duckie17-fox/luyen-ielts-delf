import type { Metadata } from "next";
import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { LESSONS, lessonItem } from "@/lib/lesson-list";
import { readMarks } from "@/lib/marks";
import { Head } from "../../head";

export const metadata: Metadata = { title: "Bài học tiếng Trung" };

export default async function ChineseLessonsPage() {
  const { supabase } = await requireSession();
  const marks = await readMarks(supabase);
  const lessons = LESSONS.filter((lesson) => lesson.lang === "zh")
    .map((lesson) => ({ ...lesson, done: marks.get(lessonItem(lesson.slug))?.done ?? false }));
  return (
    <>
      <Head title="Bài học tiếng Trung" lead={`Đã học ${lessons.filter(({ done }) => done).length}/${lessons.length} bài. Đọc theo thứ tự, bài đầu giúp viết đúng nét.`} />
      <section className="section sheet">
        <ul className="rows">
          {lessons.map(({ slug, title, minutes, done }) => (
            <li key={slug}>
              <Link href={`/bai-hoc/${slug}`}>{title}</Link>
              <span className={done ? "state done" : "state"}>{done ? "✓ đã học" : `${minutes} phút`}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
