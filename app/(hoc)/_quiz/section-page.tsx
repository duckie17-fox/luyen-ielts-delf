import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { readAttempts } from "@/lib/quiz/attempts";
import { partName, quizUrl, quizzesOf } from "@/lib/quiz/tests";
import { AttemptList } from "./attempt-list";
import { KindBars } from "./kind-bars";

const TEXT = {
  doc: { title: "IELTS Reading", library: "/thu-vien?ky-nang=reading" },
  nghe: { title: "IELTS Listening", library: "/thu-vien?ky-nang=listening" },
} as const;

export async function SectionPage({ section }: { section: "doc" | "nghe" }) {
  const { supabase } = await requireSession();
  const attempts = await readAttempts(supabase, section);
  const { title, library } = TEXT[section];
  const audio = section === "nghe";
  return (
    <>
      <h1>{title}</h1>
      <div className="columns">
        {quizzesOf(section, "full").map((test) => (
          <section className="section" key={test.id}>
            <h2>{test.title}</h2>
            <ul className="rows">
              <li>
                <Link href={quizUrl(test, null)}>Làm cả đề như thi thật</Link>
                <span className="muted">40 câu, {test.minutes.full} phút</span>
              </li>
              {test.parts.map((part, i) => (
                <li key={part.title}>
                  <div>
                    <Link href={quizUrl(test, i + 1, audio)}>{partName(test)} {i + 1}: <span lang="en">{part.title}</span></Link>
                    <div className="muted">{part.topic}</div>
                  </div>
                  <span className="muted">{audio ? "luyện, có tua" : `${test.minutes.part} phút`}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
        <KindBars attempts={attempts} title="Tỉ lệ đúng theo dạng câu" />
      </div>
      <p className="muted">
        {audio && "Băng do máy đọc, giọng Anh và Mỹ, chưa có giọng Úc. "}
        Đề tự soạn. Mỗi hai tuần vẫn nên làm một đề chính thức trong <Link href={library}>Thư viện</Link>.
      </p>
      <AttemptList attempts={attempts} empty="Chưa có lượt nào. Lần đầu nên làm cả đề để biết band hiện tại." />
    </>
  );
}
