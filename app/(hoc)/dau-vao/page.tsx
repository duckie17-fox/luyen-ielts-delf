import type { Metadata } from "next";
import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { formatBand } from "@/lib/dates";
import { IELTS_KEYS, IELTS_SKILLS } from "@/lib/progress";
import { readProgress } from "@/lib/progress-data";
import { findQuiz, quizUrl, resultUrl } from "@/lib/quiz/tests";
import { Head } from "../head";
import { SelfForm } from "./self-form";

export const metadata: Metadata = { title: "Test đầu vào" };

const WRITING = [
  { band: 5, text: "Tôi viết được ý chính nhưng nhiều câu sai ngữ pháp, từ lặp lại, đoạn chưa rõ." },
  { band: 6, text: "Bài trả lời đúng đề, có đoạn rõ, nhưng ý còn chung chung và lỗi ngữ pháp vẫn đều đều." },
  { band: 6.5, text: "Ý được phát triển, có câu phức, nhưng từ vựng chưa chính xác và vài câu người đọc phải đoán." },
  { band: 7, text: "Lập luận rõ từ đầu tới cuối, nhiều câu không lỗi, đôi chỗ dùng từ chưa tự nhiên." },
  { band: 7.5, text: "Viết linh hoạt, phần lớn câu không lỗi, dùng được cụm từ ít gặp đúng chỗ." },
];
const SPEAKING = [
  { band: 5, text: "Tôi nói được chuyện quen thuộc nhưng dừng nhiều để tìm từ và hay sửa lại câu." },
  { band: 6, text: "Tôi nói dài được, đôi lúc lạc ý hoặc lặp từ, lỗi ngữ pháp có nhưng vẫn hiểu." },
  { band: 6.5, text: "Tôi nói trôi chảy chủ đề quen, chủ đề trừu tượng thì còn ngập ngừng." },
  { band: 7, text: "Tôi nói dài không cần cố, diễn đạt lại được khi thiếu từ, nhiều câu không lỗi." },
  { band: 7.5, text: "Tôi bàn chủ đề trừu tượng thoải mái, dùng được thành ngữ, phát âm dễ hiểu từ đầu tới cuối." },
];

export default async function PlacementTestPage() {
  const { supabase } = await requireSession();
  const { attempts, external, points } = await readProgress(supabase);
  const step = (id: string) => {
    const test = findQuiz(id)!;
    const attempt = attempts.find((a) => a.test_id === id && a.part === null);
    return { test, attempt };
  };
  const self = (skill: "writing" | "speaking") => external.find((row) => row.kind === "self" && row[skill] !== null)?.[skill] ?? null;
  const latest = {
    listening: step("l0").attempt?.band ?? null, reading: step("r0").attempt?.band ?? null,
    writing: self("writing"), speaking: self("speaking"),
  };
  const known = IELTS_KEYS.filter((skill) => latest[skill] !== null);
  const lowest = Math.min(...known.map((skill) => latest[skill]!));

  return (
    <>
      <Head title="Test đầu vào" lead="Khoảng 60 phút, chia nhiều buổi cũng được. Dùng để xếp thứ tự kỹ năng, không thay cho đề thi thật.">
        <dl className="figures"><div><dt>phần đã xong</dt><dd>{known.length}/4</dd></div></dl>
      </Head>
      {known.length === 4 && (
        <div className="notice">
          <p>
            {known.map((skill) => `${IELTS_SKILLS[skill]} ${formatBand(latest[skill]!)}`).join(", ")}.{" "}
            Nên luyện trước: {known.filter((skill) => latest[skill] === lowest).map((skill) => IELTS_SKILLS[skill]).join(", ")}.
          </p>
          <Link href="/">Xem việc hôm nay</Link>
        </div>
      )}
      <div className="columns">
        {(["l0", "r0"] as const).map((id, i) => {
          const { test, attempt } = step(id);
          return (
            <section className="section sheet" key={id}>
              <h2>{i + 1}. {test.audio ? "Nghe" : "Đọc"}, {test.minutes.full} phút</h2>
              {attempt ? (
                <p>
                  <Link href={resultUrl(test, attempt.id)}>{attempt.correct}/{attempt.marks.length} câu đúng</Link>
                  {attempt.band !== null && `, khoảng band ${formatBand(attempt.band)}`}
                </p>
              ) : <p>20 câu, có điểm ngay khi nộp.{test.audio && " Băng chỉ phát một lần, nên đeo tai nghe."}</p>}
              <div>
                <Link className={attempt ? "button quiet" : "button"} href={quizUrl(test, null)}>{attempt ? "Làm lại" : test.audio ? "Làm phần Nghe" : "Làm phần Đọc"}</Link>
              </div>
            </section>
          );
        })}
        <section className="section sheet">
          <h2>3. Viết, tự chấm</h2>
          <p>Nếu có thời gian, viết 15 phút về đề này trước khi chọn: <span lang="en">Some people prefer to work from home, others prefer the office. Which do you prefer, and why?</span></p>
          {latest.writing !== null && <p className="muted">Đang ghi: band {formatBand(latest.writing)}. Chọn lại nếu muốn đổi.</p>}
          <SelfForm skill="writing" levels={WRITING} />
        </section>
        <section className="section sheet">
          <h2>4. Nói, tự chấm</h2>
          <p>Nói thử 2 phút trước khi chọn: <span lang="en">Describe a skill you would like to learn.</span></p>
          {latest.speaking !== null && <p className="muted">Đang ghi: band {formatBand(latest.speaking)}. Chọn lại nếu muốn đổi.</p>}
          <SelfForm skill="speaking" levels={SPEAKING} />
        </section>
      </div>
      {points.length > 0 && <p><Link href="/tien-bo">Xem điểm theo thời gian</Link></p>}
    </>
  );
}
