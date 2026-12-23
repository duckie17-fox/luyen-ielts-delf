import type { Metadata } from "next";
import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { readMarks } from "@/lib/marks";
import { LANGS, RESOURCES } from "@/lib/resources";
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
  const shown = inLang.filter((resource) => skill === null || resource.skill.includes(skill));
  const href = (nextLang: string, nextSkill: string | null) =>
    `/thu-vien?tieng=${nextLang}${nextSkill ? `&ky-nang=${nextSkill}` : ""}`;

  return (
    <>
      <h1>Thư viện nguồn học</h1>
      <div className="filters">
        <nav aria-label="Ngôn ngữ">
          {Object.entries(LANGS).map(([key, name]) => (
            <Link key={key} href={href(key, null)} aria-current={key === lang ? "true" : undefined}>{name}</Link>
          ))}
        </nav>
        <nav aria-label="Kỹ năng">
          <Link href={href(lang, null)} aria-current={skill === null ? "true" : undefined}>Tất cả</Link>
          {skills.map((name) => (
            <Link key={name} href={href(lang, name)} aria-current={name === skill ? "true" : undefined}>{SKILL_NAMES[name]}</Link>
          ))}
        </nav>
      </div>
      {shown.length === 0 ? <p className="muted">Chưa có nguồn nào cho kỹ năng này.</p> : (
        <ul className="rows library">
          {shown.map((resource) => {
            const mark = marks.get(resource.id);
            return (
              <li key={resource.id}>
                <div>
                  <a href={resource.url} target="_blank" rel="noreferrer">{resource.title}</a>
                  <p>{resource.use}</p>
                  <p className="muted">
                    {resource.skill.map((name) => SKILL_NAMES[name]).join(", ")}
                    {` · ${resource.level === "all" ? "mọi trình độ" : resource.level}`}
                    {resource.cost !== "free" && " · miễn phí một phần"}
                  </p>
                  <NoteForm item={resource.id} title={resource.title} note={mark?.note ?? ""} />
                </div>
                <DoneButton item={resource.id} title={resource.title} done={mark?.done ?? false} />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
