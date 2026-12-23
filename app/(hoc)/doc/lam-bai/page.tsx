import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { attemptTitle, findTest, FULL_MINUTES, PART_MINUTES, pickParts, readPart } from "@/lib/quiz/tests";
import { RunnerLoader } from "./runner-loader";

export const metadata: Metadata = { title: "Làm bài đọc" };

export default async function TakeTestPage({ searchParams }: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireSession();
  const query = await searchParams;
  const test = findTest(String(query.de ?? ""));
  const part = test && readPart(test, query.phan);
  if (!test || part === undefined) notFound();
  return (
    <>
      <h1>{attemptTitle(test, part)}</h1>
      <RunnerLoader
        key={`${test.id}-${part}`} testId={test.id} part={part} parts={pickParts(test, part)}
        limit={part === null ? FULL_MINUTES : PART_MINUTES}
      />
    </>
  );
}
