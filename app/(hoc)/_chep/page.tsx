import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { sentencesOf, setItem, setsOf } from "@/lib/dictation";
import { readMarks } from "@/lib/marks";
import { readAttempts } from "@/lib/quiz/attempts";
import { audioOf, scriptOf } from "@/lib/quiz/keys";
import { partName, quizUrl, QUIZZES, type Quiz } from "@/lib/quiz/tests";
import { Head } from "../head";
import { Dictation } from "./dictation";

const PLACES = {
  en: { path: "/nghe/chep", back: { href: "/nghe", label: "IELTS Nghe" } },
  fr: { path: "/delf/nghe/chep", back: { href: "/delf/nghe", label: "Tiếng Pháp: Nghe" } },
} as const;

const setsIn = (test: Quiz, part: number) =>
  setsOf(sentencesOf(scriptOf(test.id).parts[part - 1].lines, audioOf(test.id).parts[part - 1].pieces));

/** Nghe chép chính tả từ băng của các phần đã làm. Phần chưa làm thì khóa, để không lộ đề. */
export async function DictationPage({ lang, searchParams }: {
  lang: "en" | "fr"; searchParams: Promise<{ de?: string; phan?: string; luot?: string }>;
}) {
  const { supabase } = await requireSession();
  const { path, back } = PLACES[lang];
  const query = await searchParams;
  const [exam, delf, marks] = await Promise.all([readAttempts(supabase), readAttempts(supabase, "delf"), readMarks(supabase)]);
  const attempts = [...exam, ...delf];
  const tests = QUIZZES.filter((test) => test.audio && test.lang === lang);
  const isOpen = (test: Quiz, part: number) => attempts.some((a) => a.test_id === test.id && (a.part === null || a.part === part));
  const isDone = (test: Quiz, part: number, set: number) => marks.get(setItem(test.id, part, set))?.done ?? false;

  if (query.de !== undefined) {
    const test = tests.find(({ id }) => id === query.de);
    const part = Number(query.phan), set = Number(query.luot);
    if (!test || !test.parts[part - 1] || !isOpen(test, part)) notFound();
    const sets = setsIn(test, part);
    if (!sets[set - 1]) notFound();
    const next = set < sets.length ? `${path}?de=${test.id}&phan=${part}&luot=${set + 1}` : null;
    return (
      <>
        <Head title="Nghe chép" back={{ href: path, label: "Nghe chép chính tả" }}
          lead={<><span lang={lang}>{test.parts[part - 1].title}</span>, lượt {set} trong {sets.length}</>} />
        <Dictation key={`${test.id}-${part}-${set}`} test={test.id} part={part} set={set} lang={lang}
          src={`/audio/${test.id}-${part}.mp3`} sentences={sets[set - 1]} next={next} list={path} />
      </>
    );
  }

  const rows = tests.flatMap((test) => test.parts.map((content, i) => ({ test, part: i + 1, title: content.title, open: isOpen(test, i + 1) })));
  const open = rows.filter((row) => row.open), locked = rows.filter((row) => !row.open);
  return (
    <>
      <Head title="Nghe chép chính tả" back={back}
        lead="Nghe từng câu, gõ lại đúng những gì nghe được. Cách nhanh nhất để biết tai mình hụt từ nào." />
      {open.length > 0 && (
        <section className="section sheet">
          <h2>Phần đã làm</h2>
          <ul className="rows">
            {open.map(({ test, part, title }) => {
              const sets = setsIn(test, part);
              return (
                <li key={`${test.id}-${part}`}>
                  <div><strong lang={lang}>{title}</strong><div className="muted">{test.title}, {partName(test).toLowerCase()} {part}</div></div>
                  <div className="toolbar">
                    {sets.map((_, i) => {
                      const done = isDone(test, part, i + 1);
                      return (
                        <Link key={i} className={done ? "chip on" : "chip"} href={`${path}?de=${test.id}&phan=${part}&luot=${i + 1}`}>
                          {done && "✓ "}Lượt {i + 1}<span className="sr">, {title}</span>
                        </Link>
                      );
                    })}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      )}
      {locked.length > 0 && (
        <section className="section sheet">
          <h2>{open.length > 0 ? "Mở sau khi làm bài" : "Làm một phần nghe trước đã"}</h2>
          <p className="muted">Lời thoại nằm trong đề, nên phải làm phần đó xong thì mới mở nghe chép.</p>
          <ul className="rows two">
            {locked.map(({ test, part, title }) => (
              <li key={`${test.id}-${part}`}>
                <div>
                  <Link href={test.use === "placement" ? "/dau-vao" : quizUrl(test, part, true)} lang={lang}>{title}</Link>
                  <div className="muted">{test.title}, {partName(test).toLowerCase()} {part}</div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
