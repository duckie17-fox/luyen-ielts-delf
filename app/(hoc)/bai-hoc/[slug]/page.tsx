import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { LESSONS, lessonItem } from "@/lib/lesson-list";
import { findLesson, lessonHtml } from "@/lib/lessons";
import { readMarks } from "@/lib/marks";
import { Head } from "../../head";
import { DoneButton } from "../../marks";
import { SayArea } from "../../say-area";

const BACK = {
  en: { href: "/bai-hoc", label: "Bài giảng IELTS" },
  fr: { href: "/delf", label: "Lộ trình DELF" },
  zh: { href: "/trung/bai-hoc", label: "Bài học tiếng Trung" },
};
type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return { title: findLesson((await params).slug)?.title };
}

export default async function LessonPage({ params }: Params) {
  const { supabase } = await requireSession();
  const lesson = findLesson((await params).slug);
  if (!lesson) notFound();
  const [html, marks] = await Promise.all([lessonHtml(lesson.slug), readMarks(supabase)]);
  const next = LESSONS.filter((other) => other.lang === lesson.lang);
  const after = next[next.findIndex((other) => other.slug === lesson.slug) + 1];
  const item = lessonItem(lesson.slug);

  return (
    <>
      <Head title={lesson.title} lead={`Khoảng ${lesson.minutes} phút`}
        back={BACK[lesson.lang]} />
      <SayArea html={html} />
      <div className="toolbar">
        <DoneButton item={item} title={lesson.title} done={marks.get(item)?.done ?? false} />
        {after && <Link href={`/bai-hoc/${after.slug}`}>Bài tiếp: {after.title}</Link>}
      </div>
    </>
  );
}
