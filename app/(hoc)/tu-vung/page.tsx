import type { Metadata } from "next";
import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { formatDate, todayInVietnam } from "@/lib/dates";
import type { Lang } from "@/lib/vocab/cards";
import { DECKS, FRENCH_LEVELS, levelOf, planSession, type Progress } from "@/lib/vocab/deck";
import { Head } from "../head";
import { LangSwitch } from "../lang-switch";
import { Session } from "./session";
import { WordList } from "./word-list";

export const metadata: Metadata = { title: "Từ vựng" };

export default async function VocabPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { supabase } = await requireSession();
  const query = await searchParams;
  const lang: Lang = query.tieng === "fr" ? "fr" : "en";
  const topics = DECKS[lang];
  const topic = topics.find((t) => t.id === query["chu-de"]);
  const round = Math.max(0, Math.min(99, Math.trunc(Number(query.them) || 0)));
  const today = todayInVietnam();

  const { data, error } = await supabase.from("vocab_cards").select("card_id, box, due_on, created_at")
    .like("card_id", `${lang}-%`).overrideTypes<Progress[], { merge: false }>();
  if (error) throw new Error(`VocabPage: ${error.message}`);
  const progress = new Map(data.map((row) => [row.card_id, row]));
  const { cards, due } = planSession(topics, progress, today, lang, { topic, extra: round > 0 });
  const upcoming = data.map((row) => row.due_on).filter((day) => day > today).sort()[0];
  const total = topics.reduce((sum, t) => sum + t.cards.length, 0);

  const href = (topicId?: string, more = 0) =>
    `/tu-vung?tieng=${lang}${topicId ? `&chu-de=${topicId}` : ""}${more ? `&them=${more}` : ""}`;
  const moreHref = href(topic?.id, round + 1);
  const left = (topic ? [topic] : topics).some((t) => t.cards.some((card) => !progress.has(card.id)));

  return (
    <>
      <Head title="Từ vựng" lead={`Đã học ${data.length}/${total} thẻ. Thẻ nhớ đúng quay lại sau 1, 3, 7, 21 rồi 60 ngày.`}>
        <LangSwitch lang={lang} href="/tu-vung" />
      </Head>
      <div className="split">
        <section className="section stage">
          {topic && <h2>Thẻ mới từ {topic.title}</h2>}
          <Session key={`${lang}-${topic?.id}-${round}`} cards={cards} lang={lang} moreHref={moreHref} empty={
            <>
              <p className="big">Đã xong thẻ của hôm nay</p>
              {upcoming && <p>Lượt ôn tiếp theo: {formatDate(upcoming)}.</p>}
              {left ? <p><Link className="button quiet" href={moreHref}>Học thêm một đợt thẻ mới</Link></p>
                : <p>{topic ? "Chủ đề này không còn thẻ mới." : "Đã học hết thẻ có sẵn."}</p>}
            </>
          } />
          {due > 40 && <p className="muted">Có {due} thẻ tới hạn, mỗi lượt ôn 40 thẻ lâu nhất.</p>}
        </section>
        <aside className="section sheet">
          <h2>Chủ đề</h2>
          {(lang === "fr" ? FRENCH_LEVELS.map(({ title }) => title) : [""]).map((level) => (
            <div key={level}>
              {level && <h3>{level}</h3>}
              <ul className="rows">
                {topics.filter((t) => !level || levelOf(t) === level).map((t) => (
                  <li key={t.id}>
                    <Link href={href(t.id)} aria-current={t === topic ? "true" : undefined}>{t.title}</Link>
                    <Learnt done={t.cards.filter((card) => progress.has(card.id)).length} of={t.cards.length} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </aside>
      </div>
      {topic && (
        <section className="section sheet">
          <h2>Thẻ trong {topic.title}</h2>
          <WordList lang={lang} cards={topic.cards.map(({ id, term, meaning }) => {
            const row = progress.get(id);
            return { id, term, meaning, status: !row ? "chưa học" : row.box >= 4 ? "đã thuộc" : `ôn ${formatDate(row.due_on)}` };
          })} />
        </section>
      )}
    </>
  );
}

const Learnt = ({ done, of }: { done: number; of: number }) =>
  <span className={done === of ? "state done" : "state"}>{done === of && "✓ "}{done}/{of}</span>;
