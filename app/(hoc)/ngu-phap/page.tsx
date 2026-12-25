import type { Metadata } from "next";
import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { nextTopic, topicStatus, type ResultRow, type TopicStatus } from "@/lib/grammar/progress";
import { PLACEMENTS, type Lang } from "@/lib/grammar/topics";
import { Head } from "../head";
import { LangSwitch } from "../lang-switch";

export const metadata: Metadata = { title: "Ngữ pháp" };

/** Chưa làm thì để trống, đỡ lặp một dòng chữ mười mấy lần. */
function State({ topic: { state, best, total } }: { topic: TopicStatus }) {
  if (best !== null) return <span className={state === "passed" ? "state done" : "state next"}>{state === "passed" && "✓ "}{best}/{total}</span>;
  if (state === "weak") return <span className="state next">nên học</span>;
  return state === "known" ? <span className="state">đã nắm</span> : null;
}

export default async function GrammarPage({ searchParams }: { searchParams: Promise<{ tieng?: string }> }) {
  const { supabase } = await requireSession();
  const lang: Lang = (await searchParams).tieng === "fr" ? "fr" : "en";
  const { data, error } = await supabase.from("practice_results").select("kind, item_id, correct, total, detail, created_at")
    .in("kind", ["grammar", "placement"]).order("id", { ascending: false }).limit(1000)
    .overrideTypes<ResultRow[], { merge: false }>();
  if (error) throw new Error(`GrammarPage: ${error.message}`);
  const status = topicStatus(data, lang);
  const next = nextTopic(status, lang);
  const passed = [...status.values()].filter(({ state }) => state === "passed").length;

  return (
    <>
      <Head title="Ngữ pháp" lead={`Đã đạt ${passed}/${status.size} chủ điểm. Câu làm sai tự vào Sổ lỗi và quay lại theo lịch ôn.`}>
        <LangSwitch lang={lang} href="/ngu-phap" />
      </Head>
      {next && (
        <section className="section sheet next">
          <div className="sheet-head">
            <div>
              <p className="muted">{status.get(next.id)!.best !== null ? `Lần trước ${status.get(next.id)!.best}/${status.get(next.id)!.total} câu, cần 9 câu để đạt` : "Học tiếp, khoảng 15 phút"}</p>
              <h2>{next.title}</h2>
            </div>
            <Link className="button" href={`/ngu-phap/${next.id}`}>Vào học</Link>
          </div>
        </section>
      )}
        {PLACEMENTS.filter(({ id }) => id.startsWith(lang)).map((placement) => {
          const taken = data.find((row) => row.kind === "placement" && row.item_id === placement.id);
          return (
            <section className="section sheet" key={placement.id}>
              <div className="sheet-head">
                <div>
                  <h2>{lang === "en" ? "Cho bài Viết và Nói" : placement.title}</h2>
                  <p className="muted">{taken ? `Kiểm tra xếp mức: ${taken.correct}/${taken.total} câu đúng.` : `Chưa biết bắt đầu từ đâu thì làm ${placement.topics.length * 2} câu xếp mức, 15 phút.`}</p>
                </div>
                <Link className="button quiet" href={`/ngu-phap/kiem-tra?bai=${placement.id}`}>{taken ? "Kiểm tra lại" : "Kiểm tra xếp mức"}</Link>
              </div>
              <ul className="rows two">
                {placement.topics.map((topic) => (
                  <li key={topic.id}>
                    <Link href={`/ngu-phap/${topic.id}`} aria-current={topic === next ? "true" : undefined}>{topic.title}</Link>
                    <State topic={status.get(topic.id)!} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
    </>
  );
}
