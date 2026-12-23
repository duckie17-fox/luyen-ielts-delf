import type { Metadata } from "next";
import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { nextTopic, topicStatus, type ResultRow, type TopicStatus } from "@/lib/grammar/progress";
import { PLACEMENTS, type Lang } from "@/lib/grammar/topics";
import { LANGS } from "@/lib/resources";

export const metadata: Metadata = { title: "Ngữ pháp" };

const label = ({ state, best, total }: TopicStatus) =>
  best !== null ? `${state === "passed" ? "✓ " : ""}${best}/${total}` : { weak: "nên học", known: "đã nắm", new: "chưa làm", passed: "" }[state];

export default async function GrammarPage({ searchParams }: { searchParams: Promise<{ tieng?: string }> }) {
  const { supabase } = await requireSession();
  const lang: Lang = (await searchParams).tieng === "fr" ? "fr" : "en";
  const { data, error } = await supabase.from("practice_results").select("kind, item_id, correct, total, detail, created_at")
    .in("kind", ["grammar", "placement"]).order("id", { ascending: false }).limit(1000)
    .overrideTypes<ResultRow[], { merge: false }>();
  if (error) throw new Error(`GrammarPage: ${error.message}`);
  const status = topicStatus(data, lang);
  const next = nextTopic(status, lang);

  return (
    <>
      <h1>Ngữ pháp</h1>
      <div className="filters">
        <nav aria-label="Ngôn ngữ">
          {Object.entries(LANGS).map(([key, name]) => (
            <Link key={key} href={`/ngu-phap?tieng=${key}`} aria-current={key === lang ? "true" : undefined}>{name}</Link>
          ))}
        </nav>
      </div>
      {next && <div className="notice"><Link href={`/ngu-phap/${next.id}`}>Học tiếp: {next.title}</Link></div>}
      <div className="columns">
        {PLACEMENTS.filter(({ id }) => id.startsWith(lang)).map((placement) => {
          const taken = data.find((row) => row.kind === "placement" && row.item_id === placement.id);
          return (
            <section className="section" key={placement.id}>
              <h2>{lang === "en" ? "Cho IELTS Writing và Speaking" : placement.title}</h2>
              <ul className="rows">
                <li>
                  <Link href={`/ngu-phap/kiem-tra?bai=${placement.id}`}>Kiểm tra xếp mức</Link>
                  <span className="muted">{taken ? `${taken.correct}/${taken.total}` : `${placement.topics.length * 2} câu, 15 phút`}</span>
                </li>
                {placement.topics.map((topic) => (
                  <li key={topic.id}>
                    <Link href={`/ngu-phap/${topic.id}`} aria-current={topic === next ? "true" : undefined}>{topic.title}</Link>
                    <span className="muted">{label(status.get(topic.id)!)}</span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <p className="muted">Đạt từ 9/12 câu là có dấu ✓. Câu sai tự vào Sổ lỗi và quay lại theo lịch ôn.</p>
    </>
  );
}
