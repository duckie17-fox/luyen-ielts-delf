import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import type { Exercise, Topic } from "@/lib/grammar/types";
import { countCorrect, markParts, normalize } from "@/lib/quiz/grade";
import { questionText } from "@/lib/quiz/review";
import { numbersOf, partNumbers, VERDICTS, type AnswerKey, type Script, type TestContent } from "@/lib/quiz/types";
import type { SpeakingSet } from "@/lib/speaking";

// Đọc thẳng thư mục content/, nên file mới thêm vào là được kiểm ngay. Chạy một file: -t "<id>"
const json = (path: string) => JSON.parse(readFileSync(path, "utf8"));
const filesIn = (dir: string) =>
  existsSync(dir) ? readdirSync(dir).filter((f) => /^[^.]+\.json$/.test(f)).map((f) => `${dir}/${f.slice(0, -5)}`) : [];
const words = (text: string) => text.trim().split(/\s+/).length;
const VOICE = /^([ab][fm]|ff)_[a-z]+$|^fr_(pierre|jessica)$/;

for (const path of ["reading", "listening", "delf"].flatMap((dir) => filesIn(`content/${dir}`))) {
  const { id, parts } = json(`${path}.json`) as TestContent;
  const key = json(`${path}.answers.json`) as AnswerKey;
  const script = existsSync(`${path}.script.json`) ? (json(`${path}.script.json`) as Script) : null;

  describe(id, () => {
    test("số câu liên tục, câu nào cũng có đáp án", () => {
      const numbers = parts.flatMap(partNumbers);
      expect(path.endsWith(`/${id}`)).toBe(true);
      expect(numbers).toEqual(Array.from({ length: numbers.length }, (_, i) => i + 1));
      expect(Object.keys(key).map(Number)).toEqual(numbers);
      if (/^[rl][1-9]$/.test(id)) expect(numbers).toHaveLength(40);
      if (script) expect(script.parts).toHaveLength(parts.length);
    });

    test("dẫn chứng có đúng một chỗ, đáp án hợp lệ", () => {
      parts.forEach((part, index) => {
        const texts = script
          ? script.parts[index].lines.flatMap((line) => ("text" in line && line.who !== "narrator" ? [line.text] : []))
          : part.paragraphs.map((p) => p.text);
        for (const group of part.groups) for (const n of numbersOf(group)) {
          const at = `${id} câu ${n}`;
          const { accept, evidence, why } = key[n];
          expect(why, at).toBeTruthy();
          if (accept[0] === "NOT GIVEN") expect(evidence, at).toBeNull();
          else expect(texts.join("\n").split(evidence!).length - 1, `${at}: số lần dẫn chứng xuất hiện`).toBe(1);
          if (group.kind === "gap" || group.kind === "table") {
            if (!script) for (const word of accept) {
              expect(evidence, at).toContain(word);
              expect(words(word), at).toBeLessThanOrEqual(group.limit);
            }
            if (script) expect(words(accept[0]), at).toBeLessThanOrEqual(group.limit + Number(group.number ?? 0));
          } else {
            const options =
              group.kind === "choice" ? group.items.find((item) => item.n === n)!.options.map((o) => o.key)
              : group.kind === "map" ? group.letters
              : "options" in group ? group.options.map((o) => o.key)
              : [...VERDICTS[group.kind]];
            expect(accept, at).toHaveLength(1);
            expect(options, at).toContain(accept[0]);
            expect(new Set(options).size, at).toBe(options.length);
          }
          expect(questionText(group, n), at).not.toMatch(/[{}*]/);
        }
        for (const group of part.groups) if (group.kind === "map") {
          const drawn = group.figure.flatMap((s) => ("key" in s ? [s.text] : [])).sort();
          expect(drawn, `${id}: chữ cái vẽ trên bản đồ`).toEqual([...group.letters].sort());
        }
        for (const group of part.groups) if (group.kind === "table") {
          for (const row of group.rows) expect(row, id).toHaveLength(group.head.length);
        }
      });
    });

    test("trả lời đúng hết thì được điểm tối đa", () => {
      const perfect = Object.fromEntries(Object.entries(key).map(([n, k]) => [n, k.accept[0]]));
      expect(countCorrect(markParts(parts, key, perfect))).toBe(Object.keys(key).length);
      expect(countCorrect(markParts(parts, key, {}))).toBe(0);
    });

    if (script) test("lời thoại đủ giọng, mỗi lượt không quá dài", () => {
      for (const { voices, lines } of script.parts) {
        for (const voice of Object.values(voices)) expect(voice).toMatch(VOICE);
        expect(new Set(Object.values(voices)).size, `${id}: mỗi người một giọng`).toBe(Object.keys(voices).length);
        for (const line of lines) if ("text" in line) {
          expect(words(line.text), line.text).toBeLessThanOrEqual(60);
          if (line.who !== "narrator") expect(voices, `${id}: ${line.who}`).toHaveProperty([line.who]);
        }
      }
    });
  });
}

for (const path of filesIn("content/grammar")) {
  const topic = json(`${path}.json`) as Topic;
  test(`${topic.id}: đủ bài tập, đáp án hợp lệ`, () => {
    expect(path.endsWith(`/${topic.id}`)).toBe(true);
    expect(topic.id).toMatch(/^(en|fr)-[a-z0-9-]{2,24}$/);
    expect(topic.lang).toBe(topic.id.slice(0, 2));
    expect(topic.exercises).toHaveLength(12);
    expect(topic.placement).toHaveLength(2);
    expect(topic.rules.length).toBeGreaterThan(1);
    expect(topic.mistakes.length).toBeGreaterThan(1);
    const all = [...topic.exercises, ...topic.placement];
    expect(new Set(all.map((e) => e.prompt + (e.cue ?? ""))).size).toBe(14);
    expect(new Set(topic.exercises.map((e) => e.type)).size, "ít nhất ba kiểu bài").toBeGreaterThanOrEqual(3);
    all.forEach((e: Exercise, i) => {
      const at = `${topic.id} câu ${i + 1}: ${e.prompt}`;
      expect(e.why, at).toBeTruthy();
      expect(new Set(e.answer.map(normalize)).size, at).toBe(e.answer.length);
      expect(e.answer.length, at).toBeGreaterThan(0);
      if (e.type === "choice" || e.type === "fill") expect(e.prompt.split("___"), at).toHaveLength(2);
      if (e.type === "choice") {
        expect(e.answer, at).toHaveLength(1);
        expect(e.options, at).toContain(e.answer[0]);
        expect(new Set(e.options).size, at).toBe(e.options!.length);
      } else expect(e.options, at).toBeUndefined();
      if (e.type === "fix") expect(e.answer.map(normalize), at).not.toContain(normalize(e.prompt));
      if (e.type === "rewrite") expect(e.cue, at).toBeTruthy();
    });
    for (const e of topic.placement) expect(["choice", "fill"]).toContain(e.type);
  });
}

test("đề nói: đủ câu hỏi, thẻ và bài mẫu", () => {
  const sets = json("content/speaking.json").sets as SpeakingSet[];
  expect(new Set(sets.map((s) => s.id)).size).toBe(sets.length);
  for (const { id, part1, part2, part3 } of sets) {
    expect(part1.map((t) => t.questions.length), id).toEqual([4, 4]);
    expect([part2.points.length, part2.ideas.length, part2.phrases.length, part3.questions.length], id).toEqual([4, 3, 5, 5]);
    expect(part2.followUps.length, id).toBeGreaterThan(0);
    expect(words(part2.sample), id).toBeGreaterThan(190);
    expect(words(part2.sample), id).toBeLessThan(260);
  }
});

for (const path of filesIn("content/delf-tasks")) test(`bài viết và nói ${path}`, () => {
  const { writing, speaking } = json(`${path}.json`);
  for (const task of writing) {
    expect(words(task.sample), task.title).toBeGreaterThanOrEqual(task.minWords);
    expect(words(task.sample), task.title).toBeLessThanOrEqual(Math.max(task.minWords * 1.6, 30));
  }
  for (const task of [...writing, ...speaking]) {
    for (const field of ["title", "instruction", "help"]) expect(task[field], task.title).toBeTruthy();
    expect(task.minutes, task.title).toBeGreaterThan(0);
    expect(task.notes.length, task.title).toBeGreaterThan(1);
    expect(task.checklist.length, task.title).toBeGreaterThan(3);
  }
  for (const task of speaking) {
    expect(task.prompts.length, task.title).toBeGreaterThan(2);
    for (const turn of task.sample) expect(["Examinateur", "Candidat"], task.title).toContain(turn.who);
  }
});
