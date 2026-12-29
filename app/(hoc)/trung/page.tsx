import type { Metadata } from "next";
import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { formatDate, todayInVietnam } from "@/lib/dates";
import { LESSONS, lessonItem } from "@/lib/lesson-list";
import { readMarks } from "@/lib/marks";
import { HANZI_TOPICS, planSession, type Progress } from "@/lib/vocab/deck";
import { Head } from "../head";
import { HanziSession } from "./session";

export const metadata: Metadata = { title: "Tiếng Trung" };

export default async function ChinesePage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { supabase } = await requireSession();
  const query = await searchParams;
  const topic = HANZI_TOPICS.find((t) => t.id === query["chu-de"]);
  const round = Math.max(0, Math.min(99, Math.trunc(Number(query.them) || 0)));
  const today = todayInVietnam();
  const [{ data, error }, marks] = await Promise.all([
    supabase.from("vocab_cards").select("card_id, box, due_on, created_at").like("card_id", "zh-%")
      .overrideTypes<Progress[], { merge: false }>(),
    readMarks(supabase),
  ]);
  if (error) throw new Error(`ChinesePage: ${error.message}`);
  const progress = new Map(data.map((row) => [row.card_id, row]));
  const { cards } = planSession(HANZI_TOPICS, progress, today, "zh", { topic, extra: round > 0 });
  const upcoming = data.map((row) => row.due_on).filter((day) => day > today).sort()[0];
  const total = HANZI_TOPICS.reduce((sum, t) => sum + t.cards.length, 0);
  const href = (id?: string, more = 0) => {
    const params = new URLSearchParams({ ...(id && { "chu-de": id }), ...(more && { them: String(more) }) }).toString();
    return params ? `/trung?${params}` : "/trung";
  };
  const left = (topic ? [topic] : HANZI_TOPICS).some((t) => t.cards.some((card) => !progress.has(card.id)));

  return (
    <>
      <Head title="Tiếng Trung" lead={`Đã học ${data.length}/${total} từ. Chữ giản thể, viết từng nét bằng trackpad.`} />
      <div className="split">
        <section className="section stage">
          {topic && <h2>Từ mới trong {topic.title}</h2>}
          <HanziSession key={`${topic?.id}-${round}`} cards={cards} moreHref={href(topic?.id, round + 1)} empty={
            <>
              <p className="big">Đã xong từ của hôm nay</p>
              {upcoming && <p>Lượt ôn tiếp theo: {formatDate(upcoming)}.</p>}
              {left ? <p><Link className="button quiet" href={href(topic?.id, round + 1)}>Học thêm một đợt từ mới</Link></p>
                : <p>{topic ? "Chủ đề này không còn từ mới." : "Đã học hết từ có sẵn."}</p>}
            </>
          } />
        </section>
        <aside className="stack">
          <section className="section sheet">
            <h2>Đọc trước khi viết</h2>
            <ul className="rows">
              {LESSONS.filter((lesson) => lesson.lang === "zh").map((lesson) => {
                const done = marks.get(lessonItem(lesson.slug))?.done;
                return (
                  <li key={lesson.slug}>
                    <Link href={`/bai-hoc/${lesson.slug}`}>{lesson.title}</Link>
                    <span className={done ? "state done" : "state"}>{done ? "✓ đã học" : `${lesson.minutes} phút`}</span>
                  </li>
                );
              })}
            </ul>
          </section>
          <section className="section sheet">
            <h2>Chủ đề</h2>
            <ul className="rows">
              {HANZI_TOPICS.map((t) => {
                const learnt = t.cards.filter((card) => progress.has(card.id)).length;
                return (
                  <li key={t.id}>
                    <Link href={href(t.id)} aria-current={t === topic ? "true" : undefined}>{t.title}</Link>
                    <span className={learnt === t.cards.length ? "state done" : "state"}>{learnt}/{t.cards.length}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        </aside>
      </div>
      {topic && (
        <section className="section sheet">
          <h2>Từ trong {topic.title}</h2>
          <p className="muted">Bấm vào một từ để tập viết riêng từ đó.</p>
          <ul className="rows">
            {topic.cards.map((card) => {
              const row = progress.get(card.id);
              return (
                <li key={card.id}>
                  <span><Link className="hanzi" lang="zh" href={`/trung/luyen/${card.id}`}>{card.term}</Link> <span lang="zh-Latn">{card.pinyin}</span>: {card.meaning}</span>
                  <span className="state">{!row ? "chưa học" : row.box >= 4 ? "đã thuộc" : `ôn ${formatDate(row.due_on)}`}</span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </>
  );
}
