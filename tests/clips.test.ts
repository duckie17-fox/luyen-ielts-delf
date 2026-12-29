import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { clipUrl } from "@/lib/clips";
import { DELF_TASKS } from "@/lib/delf";
import { LESSONS } from "@/lib/lesson-list";
import { SPEAKING_SETS, turnsOf } from "@/lib/speaking";
import { readTopic } from "@/lib/grammar/content";
import { TOPICS, langOf } from "@/lib/grammar/topics";
import { splitExample } from "@/lib/vocab/cards";
import { DECKS } from "@/lib/vocab/deck";

const missing = (lang: "en" | "fr" | "zh", texts: string[]) => texts.filter((text) => !existsSync(`public${clipUrl(text, lang)}`));

test("mã file đọc sẵn giống scripts/audio/say.py", () => {
  expect(clipUrl("l'école", "fr")).toBe("/audio/say/fr-242845722d3301a9.mp3");
});

// Thiếu file thì web vẫn đọc bằng giọng trình duyệt, nhưng khi sửa nội dung phải chạy lại say.py.
test("mọi câu bấm nghe được đều có file đọc sẵn", () => {
  for (const lang of ["en", "fr", "zh"] as const) {
    expect(missing(lang, DECKS[lang].flatMap((topic) => topic.cards).flatMap(({ term, example }) => {
      const { before, answer, after } = splitExample(example);
      return [term, before + answer + after];
    }))).toEqual([]);
  }
  for (const { id } of TOPICS) {
    expect(missing(langOf(id), readTopic(id).rules.flatMap((rule) => rule.examples.map((example) => example.text)))).toEqual([]);
  }
  for (const { slug } of LESSONS) {
    for (const [, lang, text] of readFileSync(`content/lessons/${slug}.md`, "utf8").matchAll(/\{(fr|en|zh):([^}]+)\}/g))
      expect(missing(lang as "en" | "fr" | "zh", [text]), slug).toEqual([]);
  }
  for (const set of SPEAKING_SETS)
    expect(missing("en", turnsOf(set, [1, 2, 3]).flatMap(({ intro, question }) => (intro ? [intro, question] : [question])))).toEqual([]);
  for (const { speaking } of Object.values(DELF_TASKS))
    expect(missing("fr", speaking.flatMap((task) => [...task.prompts, ...task.sample.map((line) => line.text)]))).toEqual([]);
});
