import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { HANZI_TOPICS } from "@/lib/vocab/deck";
import { Head } from "../../../head";
import { WordCard } from "../../word-card";
import { Practice } from "./practice";

export const metadata: Metadata = { title: "Tập viết" };

export default async function PracticePage({ params }: { params: Promise<{ id: string }> }) {
  await requireSession();
  const { id } = await params;
  const topic = HANZI_TOPICS.find((t) => t.cards.some((card) => card.id === id));
  const card = topic?.cards.find((c) => c.id === id);
  if (!topic || !card) notFound();
  return (
    <>
      <Head title="Tập viết" lead="Viết bao nhiêu lần cũng được, không ảnh hưởng lịch ôn." back={{ href: `/trung?chu-de=${topic.id}`, label: topic.title }} />
      <section className="section stage vocab">
        <div className="hanzi-work"><Practice term={card.term} /><WordCard card={card} /></div>
      </section>
    </>
  );
}
