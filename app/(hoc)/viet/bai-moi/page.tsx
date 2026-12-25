import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { hasClaudeKey } from "@/lib/claude";
import type { Feedback } from "@/lib/writing/feedback";
import { CUSTOM_PROMPT, findPrompt, MIN_WORDS, TIME_LIMIT, type Figure as FigureData, type Task } from "@/lib/writing/prompts";
import { splitTitle } from "@/lib/titles";
import { Head } from "../../head";
import { Figure } from "../figure";
import { EditorLoader } from "./editor-loader";
import { Tips } from "./tips";

type Parent = {
  id: number; prompt_id: string; task: Task; title: string; prompt: string; figure: FigureData | null;
  essay: string; feedback: Feedback | null;
};
type Query = Promise<Record<string, string | string[] | undefined>>;

export default async function NewEssayPage({ searchParams }: { searchParams: Query }) {
  const { supabase } = await requireSession();
  const query = await searchParams;

  let parent: Parent | null = null;
  if (query["viet-lai"] !== undefined) {
    const { data } = await supabase
      .from("writing_attempts")
      .select("id, prompt_id, task, title, prompt, figure, essay, feedback")
      .eq("id", Number(query["viet-lai"]) || 0)
      .maybeSingle<Parent>();
    if (!data) notFound();
    parent = data;
  }
  const id = parent?.prompt_id ?? String(query.de ?? "");
  const custom = !parent && id === CUSTOM_PROMPT;
  const found = parent ? null : findPrompt(id);
  if (!parent && !found && !custom) notFound();

  const task = parent?.task ?? found?.task ?? 2;
  const text = parent?.prompt ?? found?.text ?? "";
  const figure = parent?.figure ?? found?.figure ?? null;
  const priorities = parent?.feedback?.priorities ?? [];

  return (
    <>
      <Head title={parent || found ? splitTitle((parent ?? found)!.title)[1] : "Đề tự nhập"} back={{ href: "/viet", label: "IELTS Viết" }}
        lead={custom ? undefined : `Task ${task}, ít nhất ${MIN_WORDS[task]} từ, ${TIME_LIMIT[task]} phút`} />
      <div className="workspace">
        <section className="section">
          {!custom && (
            <>
              <h2>Đề bài</h2>
              <p className="prompt" lang="en">{text}</p>
              {figure && <Figure data={figure} />}
            </>
          )}
          {priorities.length > 0 && (
            <>
              <h2>Ba việc cần sửa ở lần này</h2>
              <ol className="steps">{priorities.map((item) => <li key={item}>{item}</li>)}</ol>
            </>
          )}
          <Tips task={custom ? null : task} />
        </section>
        <EditorLoader
          key={parent ? `vl-${parent.id}` : id}
          promptId={id}
          task={task}
          custom={custom}
          parentId={parent?.id ?? null}
          initialEssay={parent?.essay ?? ""}
          canGrade={hasClaudeKey()}
        />
      </div>
    </>
  );
}
