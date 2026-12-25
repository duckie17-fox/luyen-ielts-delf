"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { isRight } from "@/lib/grammar/check";
import type { Exercise } from "@/lib/grammar/types";
import { locate, sameAnswer } from "@/lib/writing/text";
import { AccentInput } from "../accent-input";
import { ErrorExplanation, errorName, type ErrorView } from "../error-card";
import { ExerciseForm } from "../exercise-form";
import { Steps } from "../steps";
import { rateError, stopReviewing } from "./actions";

export type DueError = ErrorView & { id: number; box: number; sentence: string; lang: string; exercise: Exercise | null };

export function Review({ due }: { due: DueError[] }) {
  const router = useRouter();
  const [queue] = useState(due); // giữ nguyên danh sách trong một lượt ôn
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<"right" | "wrong" | null>(null);
  const [error, setError] = useState("");
  const card = queue[index];

  async function rate(correct: boolean) {
    setResult(correct ? "right" : "wrong");
    const saved = await rateError(card.id, card.box, correct).catch(() => ({ error: "Mất kết nối, lượt ôn này chưa lưu." }));
    setError(saved.error ?? "");
  }
  function next() {
    setAnswer("");
    setResult(null);
    setError("");
    setIndex(index + 1);
    if (index + 1 === queue.length) router.refresh();
  }

  if (!card) {
    return <p>Xong {queue.length} lỗi. Lỗi sửa đúng quay lại sau 1, 3, 7, 21 rồi 60 ngày; lỗi sửa sai quay lại ngày mai.</p>;
  }
  const { exercise } = card;
  const place = locate(card.sentence, card.quote);
  return (
    <div className="section">
      <Steps at={index} of={queue.length} note={errorName(card.category)} />
      {exercise ? (
        <ExerciseForm key={card.id} exercise={exercise} lang={card.lang} locked={result !== null}
          onAnswer={(given) => void rate(isRight(exercise, given))} />
      ) : <>
      <p className="review-sentence" lang={card.lang}>
        {place ? (
          <>{card.sentence.slice(0, place.start)}<span className="wrong">{place.quote}</span>{card.sentence.slice(place.end)}</>
        ) : <span className="wrong">{card.quote}</span>}
      </p>
      <form key={card.id} className="form" onSubmit={(event) => {
        event.preventDefault();
        if (result === null && answer.trim()) void rate(sameAnswer(answer, card.fix));
      }}>
        <AccentInput label="Viết lại phần gạch chân cho đúng" value={answer} onChange={setAnswer} lang={card.lang}
          readOnly={result !== null} />
        {result === null && <button className="button">Kiểm tra</button>}
      </form>
      </>}
      <div role="status" className="section">
        {result !== null && (
          <>
            <p className={result === "wrong" ? "answer off error" : "answer"}>
              <span>{result === "right" ? "Đúng: " : "Đáp án: "}<strong lang={card.lang}>{(exercise ? exercise.answer[0] : card.fix) || "(bỏ đi)"}</strong></span>
            </p>
            <ErrorExplanation detail={exercise ? { why: exercise.why } : card.detail} category={card.category} lang={card.lang} />
            <div className="toolbar">
              <button className="button" onClick={next}>{index + 1 < queue.length ? "Câu tiếp" : "Kết thúc"}</button>
              {result === "wrong" && (
                <button className="link-button" onClick={() => rate(true)}>Câu của anh cũng đúng</button>
              )}
              <button className="link-button" onClick={async () => {
                const saved = await stopReviewing(card.id).catch(() => ({ error: "Mất kết nối, chưa bỏ được." }));
                if (saved.error) setError(saved.error);
                else next();
              }}>Thôi ôn lỗi này</button>
            </div>
          </>
        )}
        {error && <p className="error">{error}</p>}
      </div>
    </div>
  );
}
