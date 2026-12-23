import type { Metadata } from "next";
import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { dayInVietnam, formatBand } from "@/lib/dates";
import { SPEAKING_SETS } from "@/lib/speaking";

export const metadata: Metadata = { title: "IELTS Speaking" };

type Row = { item_id: string; created_at: string; detail: { band: number; note: string } };

export default async function SpeakingPage() {
  const { supabase } = await requireSession();
  const { data, error } = await supabase.from("practice_results").select("item_id, created_at, detail")
    .eq("kind", "speaking").order("id", { ascending: false }).limit(200).overrideTypes<Row[], { merge: false }>();
  if (error) throw new Error(`SpeakingPage: ${error.message}`);
  const notes = data.filter((row) => row.detail.note).slice(0, 5);
  return (
    <>
      <div>
        <h1>IELTS Speaking</h1>
        <p className="muted">Giám khảo hỏi bằng giọng đọc, anh trả lời và ghi âm, rồi nghe lại và tự chấm. Chưa có AI chấm.</p>
      </div>
      <div className="columns">
        <section className="section">
          <h2>Bộ đề</h2>
          <ul className="rows">
            {SPEAKING_SETS.map((set) => {
              const last = data.find((row) => row.item_id === set.id);
              return (
                <li key={set.id}>
                  <Link href={`/noi/${set.id}`}>{set.topic}</Link>
                  <span className="muted">{last ? `tự chấm ${formatBand(last.detail.band)}` : "chưa luyện"}</span>
                </li>
              );
            })}
          </ul>
        </section>
        {notes.length > 0 && (
          <section className="section">
            <h2>Điều cần sửa đã ghi</h2>
            <ul className="log">
              {notes.map((row) => <li key={row.created_at}><div>{row.detail.note}<div className="muted">{dayInVietnam(row.created_at)}</div></div></li>)}
            </ul>
          </section>
        )}
      </div>
      <p><Link href="/bai-hoc/speaking">Đọc bài giảng về Nói và phát âm</Link></p>
    </>
  );
}
