"use client";

import { useRef, useState } from "react";
import type { SpeakingTask } from "@/lib/delf";
import { Interview } from "../../noi/interview";
import { Recordings } from "../../noi/recordings";
import { SayArea } from "../../say-area";
import { Checklist } from "./checklist";

const TALK = 30;

export function Speaking({ level, tasks }: { level: string; tasks: SpeakingTask[] }) {
  const set = `delf-${level.toLowerCase()}`;
  const [version, setVersion] = useState(0);
  const [seen, setSeen] = useState<number[]>([]);
  const minutes = useRef(0);
  const plans = tasks.map((task) => ({
    label: task.title, hint: `${task.prompts.length} câu, khoảng ${task.minutes} phút`,
    turns: task.prompts.map((question) => ({ part: 1 as const, question, talk: TALK })),
  }));
  return (
    <>
      <div className="columns">
        {tasks.map((task) => (
          <section className="section sheet" key={task.title}>
            <h2 lang="fr">{task.title}</h2>
            <p className="prompt" lang="fr">{task.instruction}</p>
            <details><summary>Đề nghĩa là gì</summary><p>{task.help}</p></details>
          </section>
        ))}
      </div>
      <section className="section stage">
        <h2>Luyện với giám khảo</h2>
        <Interview set={set} lang="fr" plans={plans} onDone={(plan, spent, recorded) => {
          minutes.current += spent;
          setSeen((list) => (list.includes(plan) ? list : [...list, plan]));
          if (recorded) setVersion((v) => v + 1);
        }} />
      </section>
      <section className="section sheet">
        <h2>Bản ghi của anh</h2>
        <Recordings set={set} version={version} />
      </section>
      {tasks.map((task, i) => (
        <details className="section-details" key={`${task.title}-${seen.includes(i)}`} open={seen.includes(i)}>
          <summary><span lang="fr">{task.title}</span>: bài mẫu</summary>
          <SayArea>
            <dl className="dialogue">
              {task.sample.map(({ who, text }, n) => (
                <div key={n}><dt lang="fr">{who}</dt><dd><button type="button" className="say" lang="fr">{text}</button></dd></div>
              ))}
            </dl>
          </SayArea>
          <ul>{task.notes.map((note) => <li key={note}>{note}</li>)}</ul>
        </details>
      ))}
      <section className="section sheet">
        <h2>Tự chấm cả ba phần</h2>
        <Checklist level={level} part="noi" titles={tasks.map((task) => task.title)} lists={tasks.map((task) => task.checklist)} texts={[]} minutes={() => minutes.current} />
      </section>
    </>
  );
}
