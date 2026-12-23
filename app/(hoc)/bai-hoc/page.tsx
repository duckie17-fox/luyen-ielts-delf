import type { Metadata } from "next";
import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { LESSONS, lessonItem } from "@/lib/lesson-list";
import { readMarks } from "@/lib/marks";

export const metadata: Metadata = { title: "Bài học" };

const GROUPS = [
  { lang: "en", title: "IELTS" },
  { lang: "fr", title: "Tiếng Pháp A1" },
] as const;

export default async function LessonsPage() {
  const { supabase } = await requireSession();
  const marks = await readMarks(supabase);
  return (
    <>
      <h1>Bài học ngắn</h1>
      <div className="columns">
        {GROUPS.map(({ lang, title }) => {
          const lessons = LESSONS.filter((lesson) => lesson.lang === lang);
          const done = lessons.filter((lesson) => marks.get(lessonItem(lesson.slug))?.done).length;
          return (
            <section className="section" key={lang}>
              <h2>{title}, đã học {done}/{lessons.length}</h2>
              <ul className="rows">
                {lessons.map((lesson) => (
                  <li key={lesson.slug}>
                    <Link href={`/bai-hoc/${lesson.slug}`}>{lesson.title}</Link>
                    <span className="muted">
                      {marks.get(lessonItem(lesson.slug))?.done ? "✓ đã học" : `${lesson.minutes} phút`}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
