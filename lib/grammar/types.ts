export type Exercise = {
  type: "choice" | "fill" | "fix" | "rewrite"; prompt: string; options?: string[]; cue?: string; answer: string[]; why: string;
};
export type Topic = {
  id: string; lang: "en" | "fr"; level: string; title: string; summary: string;
  rules: { title: string; body: string; examples: { text: string; meaning: string }[] }[];
  mistakes: { wrong: string; right: string; why: string }[];
  exercises: Exercise[]; placement: Exercise[];
};
