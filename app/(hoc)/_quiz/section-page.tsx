import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { dayInVietnam, formatBand } from "@/lib/dates";
import { currentBand, TARGET } from "@/lib/progress";
import { readProgress } from "@/lib/progress-data";
import { partName, quizUrl, quizzesOf, resultUrl } from "@/lib/quiz/tests";
import { correctFor, PART_LEVELS } from "@/lib/quiz/grade";
import { partNumbers } from "@/lib/quiz/types";
import { nextQuiz } from "@/lib/today-data";
import { BandFigures } from "../band-figures";
import { Head } from "../head";
import { AttemptList } from "./attempt-list";
import { KindBars } from "./kind-bars";

const TEXT = {
  doc: { title: "Đọc", exam: "60 phút, ba bài, 40 câu", library: "/thu-vien?ky-nang=reading", lesson: "/bai-hoc/reading" },
  nghe: { title: "Nghe", exam: "khoảng 32 phút, bốn phần, 40 câu", library: "/thu-vien?ky-nang=listening", lesson: "/bai-hoc/listening" },
} as const;

export async function SectionPage({ section }: { section: "doc" | "nghe" }) {
  const { supabase } = await requireSession();
  const progress = await readProgress(supabase);
  const attempts = progress.attempts.filter((attempt) => attempt.test.section === section);
  const { title, exam, library, lesson } = TEXT[section];
  const audio = section === "nghe";
  const next = nextQuiz(section, attempts).part;
  return (
    <>
      <Head title={`IELTS ${title}`} lead={`Đề thật: ${exam}.`}>
        <BandFigures band={currentBand(progress.points, audio ? "listening" : "reading")} target={TARGET} />
      </Head>
      <div className="split wide">
        <div className="stack">
          {quizzesOf(section, "full").map((test) => {
            const whole = attempts.find((a) => a.test_id === test.id && a.part === null);
            return (
              <section className="section sheet" key={test.id}>
                <div className="sheet-head">
                  <div>
                    <h2>{test.title}</h2>
                    <p className="muted">
                      {whole ? <>Cả đề: <Link href={resultUrl(test, whole.id)}>{whole.correct}/{whole.marks.length}
                        {whole.band !== null && `, band ${formatBand(whole.band)}`}</Link>, ngày {dayInVietnam(whole.created_at)}</>
                        : `40 câu, ${test.minutes.full} phút`}
                      {`. Đích ${formatBand(TARGET)}: đúng từ ${correctFor(section, TARGET, 40)}/40 câu`}
                    </p>
                  </div>
                  <Link className={whole ? "button quiet" : "button"} href={quizUrl(test, null)}>{whole ? "Thi lại cả đề" : "Thi cả đề"}</Link>
                </div>
                <ul className="rows">
                  {test.parts.map((part, i) => {
                    const url = quizUrl(test, i + 1, audio);
                    const last = attempts.find((a) => a.test_id === test.id && a.part === i + 1);
                    return (
                      <li key={part.title}>
                        <div>
                          <Link href={url}>{partName(test)} {i + 1}: <span lang="en">{part.title}</span></Link>
                          <div className="muted">{part.topic}. Mức {PART_LEVELS[section][i]}, nên đúng {correctFor(section, TARGET, partNumbers(part).length)}/{partNumbers(part).length}</div>
                        </div>
                        {last ? <span className="state done">✓ {last.correct}/{last.marks.length}</span>
                          : url === next.href ? <span className="state next">Luyện tiếp</span> : null}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
          <p className="note-line">
            {audio ? "Bấm từng phần để luyện, nghe lại và tua được. Thi cả đề thì băng phát một lần. Giọng Anh và Mỹ do máy đọc, chưa có giọng Úc. "
              : `Bấm từng bài để luyện trong 20 phút. `}
            Đề tự soạn, nên mỗi hai tuần vẫn làm một đề chính thức trong <Link href={library}>Thư viện</Link>.
          </p>
        </div>
        <aside className="stack">
          {audio && (
            <section className="section sheet">
              <h2>Nghe chép chính tả</h2>
              <p>Làm xong phần nào thì chép lại từng câu của phần đó, để biết tai mình hụt từ nào.</p>
              <div><Link className="button quiet" href="/nghe/chep">Vào nghe chép</Link></div>
            </section>
          )}
          <section className="section sheet">
            <h2>Đúng bao nhiêu thì được band nào</h2>
            <p>Đề IELTS không chia theo band. Ai cũng làm cùng một dạng đề, số câu đúng quyết định band.</p>
            <table>
              <thead><tr><th scope="col">Đúng từ</th><th scope="col">Band</th></tr></thead>
              <tbody>
                {[6, 6.5, 7, 7.5, 8].map((value) => (
                  <tr key={value} className={value === TARGET ? "goal" : undefined}>
                    <td>{correctFor(section, value, 40)}/40 câu</td><td>{formatBand(value)}{value === TARGET && ", đích của anh"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="muted">Mốc gần đúng, đề thật xê dịch vài câu.</p>
          </section>
          <KindBars attempts={attempts} title="Dạng câu, yếu nhất ở trên" />
          <AttemptList attempts={attempts.slice(0, 8)} empty="Chưa có lượt nào. Lần đầu nên thi cả đề để biết band hiện tại." />
          <p><Link href={lesson}>Đọc bài giảng về {title}</Link></p>
        </aside>
      </div>
    </>
  );
}
