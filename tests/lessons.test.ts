import { readdirSync, readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { LESSONS } from "@/lib/lesson-list";
import { renderLesson } from "@/lib/lessons";
import { RESOURCES } from "@/lib/resources";

const DIR = new URL("../content/lessons/", import.meta.url);

test("mỗi file bài học có trong danh sách và ngược lại", () => {
  expect(readdirSync(DIR).sort()).toEqual(LESSONS.map((lesson) => `${lesson.slug}.md`).sort());
});

test("mọi nút nghe được dựng đúng, không sót cú pháp thô", () => {
  for (const { slug } of LESSONS) {
    const html = renderLesson(readFileSync(new URL(`${slug}.md`, DIR), "utf8"));
    const text = html.replace(/<[^>]+>/g, "");
    expect(text, slug).not.toMatch(/\{(fr|en):|\*|\|/);
  }
});

test("nguồn trong Thư viện không trùng, đều là https", () => {
  expect(new Set(RESOURCES.map((r) => r.id)).size).toBe(RESOURCES.length);
  expect(RESOURCES.filter((r) => !r.url.startsWith("https://"))).toEqual([]);
});
