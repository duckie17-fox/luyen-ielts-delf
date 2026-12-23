"use client";

import { useState } from "react";
import type { Exercise } from "@/lib/grammar/types";
import { AccentInput } from "./accent-input";

const ASK: Record<Exercise["type"], string> = {
  choice: "Chọn đáp án đúng", fill: "Điền vào chỗ trống", fix: "Câu này có một lỗi, sửa lại cả câu", rewrite: "Viết lại câu",
};

/** Một câu ngữ pháp. Đổi key khi sang câu mới. */
export function ExerciseForm({ exercise, lang, locked, onAnswer }: {
  exercise: Omit<Exercise, "answer" | "why">; lang: string; locked: boolean; onAnswer: (given: string) => void;
}) {
  const { type, prompt, options, cue } = exercise;
  const [value, setValue] = useState(type === "fix" ? prompt : "");
  const [before, after] = prompt.split("___");
  return (
    <form className="form" onSubmit={(event) => {
      event.preventDefault();
      if (!locked && value.trim() && type !== "choice") onAnswer(value.trim());
    }}>
      <p className="muted">{ASK[type]}{cue && `: ${cue}`}</p>
      {type !== "fix" && (
        <p className="review-sentence" lang={lang}>
          {before}{after !== undefined && <><span className="blank">{value || "…"}</span>{after}</>}
        </p>
      )}
      {type === "choice" ? (
        <div className="options" role="group" aria-label="Các lựa chọn">
          {options!.map((option) => (
            <button key={option} type="button" className="option" lang={lang} disabled={locked} aria-pressed={value === option}
              onClick={() => { setValue(option); onAnswer(option); }}>
              {option === "–" ? "– (để trống)" : option}
            </button>
          ))}
        </div>
      ) : (
        <>
          <AccentInput label={type === "fill" ? "Phần còn thiếu" : "Cả câu"} value={value} onChange={setValue} lang={lang}
            readOnly={locked} long={type !== "fill"} />
          {!locked && <button className="button">Kiểm tra</button>}
        </>
      )}
    </form>
  );
}
