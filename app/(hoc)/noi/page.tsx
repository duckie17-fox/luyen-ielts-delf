import type { Metadata } from "next";
import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { dayInVietnam, formatBand } from "@/lib/dates";
import { currentBand, TARGET } from "@/lib/progress";
import { readProgress } from "@/lib/progress-data";
import { SPEAKING_SETS } from "@/lib/speaking";
import { splitTitle } from "@/lib/titles";
import { BandFigures } from "../band-figures";
import { Head } from "../head";

export const metadata: Metadata = { title: "IELTS Speaking" };

type Row = { item_id: string; created_at: string; detail: { band: number; note: string } };

export default async function SpeakingPage() {
  const { supabase } = await requireSession();
  const [{ data, error }, { points }] = await Promise.all([
    supabase.from("practice_results").select("item_id, created_at, detail")
      .eq("kind", "speaking").order("id", { ascending: false }).limit(200).overrideTypes<Row[], { merge: false }>(),
    readProgress(supabase),
  ]);
  if (error) throw new Error(`SpeakingPage: ${error.message}`);
  const notes = data.filter((row) => row.detail.note).slice(0, 5);
  const next = SPEAKING_SETS.find((set) => !data.some((row) => row.item_id === set.id)) ?? SPEAKING_SETS[0];
  const [, nextTopic] = splitTitle(next.topic);
  return (
    <>
      <Head title="IELTS Nói" lead="Đề thật: 11 đến 14 phút, ba phần. Giám khảo hỏi bằng giọng đọc, anh trả lời, ghi âm rồi nghe lại và tự chấm.">
        <BandFigures band={currentBand(points, "speaking")} target={TARGET} />
      </Head>
      <section className="section sheet next">
        <div className="sheet-head">
          <div>
            <p className="muted">Nên luyện tiếp, 11 đến 14 phút</p>
            <h2>{nextTopic}</h2>
          </div>
          <Link className="button" href={`/noi/${next.id}`}>Luyện bộ này</Link>
        </div>
        <p className="prompt" lang="en">{next.part2.card}</p>
      </section>
      <section className="section sheet">
        <h2>Mười bộ đề</h2>
        <ul className="rows two">
          {SPEAKING_SETS.map((set) => {
            const last = data.find((row) => row.item_id === set.id);
            const [kind, topic] = splitTitle(set.topic);
            return (
              <li key={set.id}>
                <div>
                  <Link href={`/noi/${set.id}`}>{topic}</Link>
                  <div className="muted">{kind}</div>
                </div>
                {last && <span className="state done">✓ tự chấm {formatBand(last.detail.band)}</span>}
              </li>
            );
          })}
        </ul>
      </section>
      {notes.length > 0 && (
        <section className="section sheet">
          <h2>Điều cần sửa đã ghi</h2>
          <ul className="log">
            {notes.map((row) => <li key={row.created_at}><div>{row.detail.note}<div className="muted">{dayInVietnam(row.created_at)}</div></div></li>)}
          </ul>
        </section>
      )}
      <p><Link href="/bai-hoc/speaking">Đọc bài giảng về Nói và phát âm</Link></p>
    </>
  );
}
