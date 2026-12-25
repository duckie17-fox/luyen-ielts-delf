"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { isRight } from "@/lib/grammar/check";
import type { Exercise } from "@/lib/grammar/types";
import { Steps } from "../steps";
import { ExerciseForm } from "../exercise-form";
import { saveDrill, savePlacement, type Given } from "./actions";

const MAX_QUESTION_MS = 180_000; // rời máy giữa chừng thì không tính cả buổi

/** Bài tập một chủ điểm: biết đúng sai và lý do ngay sau mỗi câu. */
export function Drill({ topicId, lang, exercises }: { topicId: string; lang: string; exercises: Exercise[] }) {
  const { index, given, answer, accept, next, state, retry } = useRun(exercises.length, (all, minutes) => saveDrill(topicId, all, minutes));
  const right = (i: number) => given[i].accepted || isRight(exercises[i], given[i].text);

  if (index === exercises.length) {
    const correct = given.filter((_, i) => right(i)).length;
    return (
      <Finish state={state} retry={retry} title={`Đúng ${correct}/${exercises.length} câu`}>
        <p>{correct === exercises.length ? "Đúng hết." : "Câu sai đã vào Sổ lỗi, ngày mai ôn lại."}</p>
        <p><Link href="/ngu-phap">Về danh sách chủ điểm</Link></p>
      </Finish>
    );
  }
  const exercise = exercises[index];
  const answered = given[index];
  const ok = answered && right(index);
  return (
    <div className="section">
      <Steps at={index} of={exercises.length} />
      <ExerciseForm key={index} exercise={exercise} lang={lang} locked={answered !== undefined} onAnswer={answer} />
      {answered && (
        <div role="status" className="section">
          <div className={ok ? "answer" : "answer off"}>
            <p className={ok ? undefined : "error"}>
              {ok ? "Đúng: " : "Đáp án: "}<strong lang={lang}>{exercise.answer[0] === "–" ? "để trống" : exercise.answer[0]}</strong>
            </p>
            {exercise.answer.length > 1 && (
              <p className="muted">Cũng đúng: <span lang={lang}>{exercise.answer.slice(1, 4).join(" / ")}</span></p>
            )}
            <p>{exercise.why}</p>
          </div>
          <div className="toolbar">
            <button className="button" autoFocus onClick={next}>{index + 1 < exercises.length ? "Câu tiếp" : "Xem kết quả"}</button>
            {!ok && exercise.type !== "choice" && <button className="link-button" onClick={accept}>Câu của anh cũng đúng</button>}
          </div>
        </div>
      )}
    </div>
  );
}

/** Kiểm tra xếp mức: không báo đúng sai từng câu, làm xong mới biết. */
export function Placement({ id, lang, items }: {
  id: string; lang: string; items: Omit<Exercise, "answer" | "why">[];
}) {
  const { index, answer, next, state, retry } = useRun(items.length, (all, minutes) => savePlacement(id, all, minutes));
  if (index === items.length) {
    return (
      <Finish state={state} retry={retry} title="Xong bài kiểm tra">
        <p><Link className="button" href="/ngu-phap">Xem nên học chủ điểm nào</Link></p>
      </Finish>
    );
  }
  const go = (text: string) => {
    answer(text);
    next();
  };
  return (
    <div className="section">
      <Steps at={index} of={items.length} />
      <ExerciseForm key={index} exercise={items[index]} lang={lang} locked={false} onAnswer={go} />
      <div><button className="link-button" onClick={() => go("")}>Không biết, sang câu sau</button></div>
    </div>
  );
}

function Finish({ title, state, retry, children }: { title: string; state: SaveState; retry: () => void; children: React.ReactNode }) {
  return (
    <div className="section" role="status">
      <p className="big">{title}</p>
      {state === "saving" ? <p className="muted">Đang lưu…</p> : state === "saved" ? children : (
        <>
          <p className="error">{state.error}</p>
          <div><button className="button" onClick={retry}>Lưu lại</button></div>
        </>
      )}
    </div>
  );
}

type SaveState = "saving" | "saved" | { error: string };

function useRun(length: number, save: (given: Given[], minutes: number) => Promise<{ error?: string }>) {
  const [index, setIndex] = useState(0);
  const [given, setGiven] = useState<Given[]>([]);
  const [state, setState] = useState<SaveState>("saving");
  const latest = useRef<Given[]>([]);
  const time = useRef({ total: 0, since: 0 });

  const update = (all: Given[]) => {
    latest.current = all;
    setGiven(all);
  };
  const tick = () => {
    const now = Date.now();
    // Câu đầu chưa có mốc bắt đầu, tính nửa phút.
    time.current.total += time.current.since ? Math.min(MAX_QUESTION_MS, now - time.current.since) : 30_000;
    time.current.since = now;
  };
  const send = async () => {
    setState("saving");
    const result = await save(latest.current, time.current.total / 60_000).catch(() => ({ error: "Mất kết nối, kết quả chưa lưu." }));
    setState(result.error ? { error: result.error } : "saved");
  };
  return {
    index, given, state, retry: () => void send(),
    answer: (text: string) => update([...latest.current, { text, accepted: false }]),
    accept: () => update(latest.current.map((item, i) => (i === index ? { ...item, accepted: true } : item))),
    next: () => {
      tick();
      setIndex(index + 1);
      if (index + 1 === length) void send();
    },
  };
}
