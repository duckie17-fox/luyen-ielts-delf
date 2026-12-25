import type { Metadata } from "next";
import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { readMarks } from "@/lib/marks";
import { RESOURCES, startWith } from "@/lib/resources";
import { Head } from "../head";
import { LangSwitch } from "../lang-switch";
import { DoneButton, NoteForm } from "../marks";

export const metadata: Metadata = { title: "Thư viện" };

const SKILL_NAMES: Record<string, string> = {
  listening: "Nghe", reading: "Đọc", writing: "Viết", speaking: "Nói", pronunciation: "Phát âm",
  vocabulary: "Từ vựng", grammar: "Ngữ pháp",
};

export default async function LibraryPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { supabase } = await requireSession();
  const query = await searchParams;
  const lang = query.tieng === "fr" ? "fr" : "en";
  const skill = Object.hasOwn(SKILL_NAMES, String(query["ky-nang"])) ? String(query["ky-nang"]) : null;
  const marks = await readMarks(supabase);

  const inLang = RESOURCES.filter((resource) => resource.lang === lang);
  const skills = Object.keys(SKILL_NAMES).filter((name) => inLang.some((resource) => resource.skill.includes(name)));
  // Đang xem mọi kỹ năng thì không đánh dấu, vì khi đó gần nửa danh sách đều là "dùng trước".
  const first = skill === null ? undefined : startWith(lang, skill);
  const shown = inLang.filter((resource) => skill === null || resource.skill.includes(skill))
    .sort((a, b) => Number(b.id === first) - Number(a.id === first));
  const href = (nextLang: string, nextSkill: string | null) =>
    `/thu-vien?tieng=${nextLang}${nextSkill ? `&ky-nang=${nextSkill}` : ""}`;

  return (
    <>
      <Head title="Thư viện" lead={`${inLang.length} nguồn bên ngoài, đã dùng ${inLang.filter((resource) => marks.get(resource.id)?.done).length}. Lọc theo kỹ năng đang cần.`}>
        <LangSwitch lang={lang} href="/thu-vien" />
      </Head>
      <div className="filters">
        <nav aria-label="Kỹ năng">
          <Link href={href(lang, null)} aria-current={skill === null ? "true" : undefined}>Tất cả</Link>
          {skills.map((name) => (
            <Link key={name} href={href(lang, name)} aria-current={name === skill ? "true" : undefined}>{SKILL_NAMES[name]}</Link>
          ))}
        </nav>
      </div>
      {shown.length === 0 ? <p className="muted">Chưa có nguồn nào cho kỹ năng này.</p> : (
        <section className="sheet">
        <ul className="rows library">
          {shown.map((resource) => {
            const mark = marks.get(resource.id);
            return (
              <li key={resource.id}>
                <div>
                  <a href={resource.url} target="_blank" rel="noreferrer">{resource.title}</a>
                  {resource.id === first && <span className="state next">Nên dùng trước</span>}
                  <p className="muted">
                    {resource.use}. {resource.skill.map((name) => SKILL_NAMES[name]).join(", ")}
                    {`, ${resource.level === "all" ? "mọi trình độ" : resource.level}`}
                    {resource.cost !== "free" && ", miễn phí một phần"}
                  </p>
                  <NoteForm item={resource.id} title={resource.title} note={mark?.note ?? ""} />
                </div>
                <DoneButton item={resource.id} title={resource.title} done={mark?.done ?? false} label="Đã học" />
              </li>
            );
          })}
        </ul>
        </section>
      )}
    </>
  );
}
