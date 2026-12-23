import { sameAnswer } from "@/lib/writing/text";
import type { Exercise } from "./types";

export const isRight = (exercise: Pick<Exercise, "answer">, given: string) =>
  exercise.answer.some((answer) => sameAnswer(answer, given));

/** Câu đầy đủ sau khi điền, để ôn lại trong Sổ lỗi. */
export const filled = (prompt: string, word: string) => prompt.replace("___", word === "–" ? "" : word).replace(/ {2,}/g, " ").trim();
