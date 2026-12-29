import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { addDays, todayInVietnam } from "./dates";
import { nextTopic, topicStatus, type ResultRow } from "./grammar/progress";
import { nextFrench } from "./french";
import { readMarks } from "./marks";
import { readProgress } from "./progress-data";
import { partName, quizUrl, quizzesOf, type Quiz } from "./quiz/tests";
import type { Attempt } from "./quiz/attempts";
import { SPEAKING_SETS } from "./speaking";
import type { Main, TodayInput } from "./today";
import { HANZI_NOTE } from "./skills";
import { PROMPTS } from "./writing/prompts";

type Next = TodayInput["next"][Main];

/** Phần chưa làm đứng đầu; làm hết rồi thì quay lại phần lâu nhất. */
export function nextQuiz(section: "nghe" | "doc", attempts: Attempt[]): Next {
  const tests = quizzesOf(section, "full");
  const audio = section === "nghe";
  const age = (match: (attempt: Attempt) => boolean) => attempts.findIndex(match); // attempts mới nhất đứng đầu
  const oldest = <T,>(items: T[], ageOf: (item: T) => number) =>
    items.find((item) => ageOf(item) < 0) ?? items.reduce((top, item) => (ageOf(item) > ageOf(top) ? item : top));
  const { test, part } = oldest(tests.flatMap((test) => test.parts.map((_, i) => ({ test, part: i + 1 }))),
    ({ test, part }) => age((a) => a.test_id === test.id && (a.part === null || a.part === part)));
  const whole = oldest(tests, (candidate: Quiz) => age((a) => a.test_id === candidate.id && a.part === null));
  return {
    part: { title: `${audio ? "Nghe" : "Đọc"}: ${test.title}, ${partName(test).toLowerCase()} ${part}`, href: quizUrl(test, part, audio), minutes: test.minutes.part + 10 },
    whole: { title: `${audio ? "Nghe" : "Đọc"}: ${whole.title}, cả đề`, href: quizUrl(whole, null), minutes: whole.minutes.full + 15 },
  };
}
const both = (task: Next["part"]): Next => ({ part: task, whole: task });

export async function readToday(supabase: SupabaseClient) {
  const today = todayInVietnam();
  const [progress, log, results, marks] = await Promise.all([
    readProgress(supabase),
    supabase.from("study_log").select("skill, studied_on, note").gte("studied_on", addDays(today, -60)).lte("studied_on", today)
      .order("studied_on", { ascending: false }).overrideTypes<{ skill: string; studied_on: string; note: string }[], { merge: false }>(),
    supabase.from("practice_results").select("kind, item_id, correct, total, detail, created_at").order("id", { ascending: false }).limit(1000)
      .overrideTypes<ResultRow[], { merge: false }>(),
    readMarks(supabase),
  ]);
  const error = log.error ?? results.error;
  if (error) throw new Error(`readToday: ${error.message}`);

  const { attempts, writing, external, points } = progress;
  const day = (timestamp?: string) => (timestamp ? todayInVietnam(new Date(timestamp)) : undefined);
  const logged = (skill: string) => log.data!.find((row) => row.skill === skill)?.studied_on;
  const latest = (...days: (string | undefined)[]) => days.filter((d) => d !== undefined).sort().at(-1);
  const result = (match: (row: ResultRow) => boolean) => day(results.data!.find(match)?.created_at);

  const written = new Set(writing.map((row) => row.prompt_id));
  // Task 2 chiếm hai phần ba điểm nên viết hai bài Task 2 thì một bài Task 1.
  const task = writing.length % 3 === 2 ? 1 : 2;
  const prompt = PROMPTS.find((p) => p.task === task && !written.has(p.id)) ?? PROMPTS.find((p) => !written.has(p.id)) ?? PROMPTS[0];
  const spoken = results.data!.filter((row) => row.kind === "speaking").map((row) => row.item_id);
  const set = SPEAKING_SETS.find((s) => !spoken.includes(s.id)) ?? SPEAKING_SETS.find((s) => s.id === spoken.at(-1)) ?? SPEAKING_SETS[0];
  const topic = nextTopic(topicStatus(results.data!, "en"), "en");
  const did = (id: string) => attempts.some((attempt) => attempt.test_id === id && attempt.part === null);

  return {
    points, external,
    tested: (did("l0") && did("r0")) || external.some((row) => row.exam === "ielts" && row.listening !== null && row.reading !== null),
    lastDone: {
      listening: latest(logged("listening"), day(attempts.find((a) => a.test.section === "nghe")?.created_at)),
      reading: latest(logged("reading"), day(attempts.find((a) => a.test.section === "doc")?.created_at)),
      writing: day(writing[0]?.created_at),
      speaking: latest(logged("speaking"), result((row) => row.kind === "speaking")),
      grammar: result((row) => row.kind === "grammar" && row.item_id.startsWith("en")),
      french: logged("french"),
      chinese: log.data!.find((row) => row.note.startsWith(HANZI_NOTE))?.studied_on,
    } satisfies TodayInput["lastDone"],
    next: {
      listening: nextQuiz("nghe", attempts), reading: nextQuiz("doc", attempts),
      writing: both({ title: `Viết Task ${prompt.task}: ${prompt.title}`, href: `/viet/bai-moi?de=${prompt.id}`, minutes: prompt.task === 2 ? 40 : 20 }),
      speaking: both({ title: `Nói: ${set.topic}`, href: `/noi/${set.id}`, minutes: 20 }),
      grammar: both(topic
        ? { title: `Ngữ pháp: ${topic.title}`, href: `/ngu-phap/${topic.id}`, minutes: 20 }
        : { title: "Ngữ pháp: làm lại bài kiểm tra", href: "/ngu-phap/kiem-tra?bai=en", minutes: 15 }),
    } satisfies TodayInput["next"],
    french: nextFrench(attempts, results.data!, marks),
  };
}
