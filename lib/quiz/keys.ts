import "server-only"; // đáp án không gửi xuống trình duyệt khi đang làm bài
import r1 from "@/content/reading/r1.answers.json";
import r2 from "@/content/reading/r2.answers.json";
import type { AnswerKey } from "./types";

export const ANSWER_KEYS: Record<string, AnswerKey> = { r1, r2 };
