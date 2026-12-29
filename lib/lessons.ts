import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { marked } from "marked";
import { LESSONS } from "./lesson-list";

export const findLesson = (slug: string) => LESSONS.find((lesson) => lesson.slug === slug);

/**
 * Nội dung bài học thành HTML. Bài do dự án tự soạn nên không cần lọc thẻ.
 * {fr:bonjour} thành nút bấm để nghe trình duyệt đọc.
 */
export async function lessonHtml(slug: string): Promise<string> {
  if (!findLesson(slug)) throw new Error(`Không có bài học ${slug}`);
  return renderLesson(await readFile(join(process.cwd(), "content", "lessons", `${slug}.md`), "utf8"));
}

export const renderLesson = (markdown: string) =>
  marked.parse(
    markdown.replace(/\{(fr|en|zh):([^}]+)\}/g, '<button type="button" class="say" lang="$1">$2</button>'),
    { async: false },
  ).replaceAll("<table>", '<div class="scroll"><table>').replaceAll("</table>", "</table></div>");
