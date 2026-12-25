import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { readTopic } from "@/lib/grammar/content";
import { findTopic, langOf, topicsOf } from "@/lib/grammar/topics";
import { Head } from "../../head";
import { SayArea } from "../../say-area";
import { Drill } from "../drill";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return { title: findTopic((await params).id)?.title };
}

export default async function TopicPage({ params }: Params) {
  await requireSession();
  const found = findTopic((await params).id);
  if (!found) notFound();
  const topic = readTopic(found.id);
  const lang = langOf(found.id);
  const list = topicsOf(lang);
  const after = list[list.findIndex((other) => other.id === found.id) + 1];

  return (
    <>
      <Head title={topic.title} lead={topic.summary} back={{ href: `/ngu-phap?tieng=${lang}`, label: "Ngữ pháp" }}>
        <a className="button" href="#bai-tap">Làm {topic.exercises.length} câu bài tập</a>
      </Head>
      <SayArea>
        <div className="lesson">
          {topic.rules.map((rule) => (
            <section className="rule" key={rule.title}>
              <h2>{rule.title}</h2>
              <p>{rule.body}</p>
              <ul className="examples">
                {rule.examples.map(({ text, meaning }) => (
                  <li key={text}>
                    <button type="button" className="say" lang={lang}>{text}</button>
                    <span className="muted">{meaning}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
          <h2>Lỗi hay gặp</h2>
          <ul className="examples mistakes">
            {topic.mistakes.map(({ wrong, right, why }) => (
              <li key={wrong}>
                <span className="wrong" lang={lang}>{wrong}</span>
                <strong lang={lang}>{right}</strong>
                <span className="muted">{why}</span>
              </li>
            ))}
          </ul>
        </div>
      </SayArea>
      <section className="section stage narrow" id="bai-tap">
        <h2>Bài tập</h2>
        <Drill key={topic.id} topicId={topic.id} lang={lang} exercises={topic.exercises} />
      </section>
      {after && <p><Link href={`/ngu-phap/${after.id}`}>Chủ điểm tiếp: {after.title}</Link></p>}
    </>
  );
}
