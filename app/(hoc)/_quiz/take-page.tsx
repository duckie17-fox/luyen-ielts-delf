import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { audioOf } from "@/lib/quiz/keys";
import { attemptTitle, findQuiz, partName, pickParts, readPart, type Quiz } from "@/lib/quiz/tests";
import { RunnerLoader } from "./runner-loader";

type Query = Promise<Record<string, string | string[] | undefined>>;

export async function TakePage({ section, searchParams }: { section: Quiz["section"]; searchParams: Query }) {
  await requireSession();
  const query = await searchParams;
  const test = findQuiz(String(query.de ?? ""));
  const part = test && readPart(test, query.phan);
  if (!test || test.section !== section || part === undefined) notFound();
  const practice = test.audio && query["che-do"] === "luyen";
  const tracks = test.audio
    ? audioOf(test.id).parts
      .map(({ seconds }, i) => ({ src: `/audio/${test.id}-${i + 1}.mp3`, seconds }))
      .filter((_, i) => part === null || i === part - 1)
    : undefined;
  return (
    <>
      <h1>{attemptTitle(test, part)}</h1>
      <RunnerLoader
        key={`${test.id}-${part}-${practice}`} testId={test.id} part={part} parts={pickParts(test, part)} lang={test.lang}
        partName={partName(test)} practice={practice} tracks={tracks}
        limit={tracks ? Math.round(tracks.reduce((sum, track) => sum + track.seconds, 0) / 60) + 2
          : part === null ? test.minutes.full : test.minutes.part}
      />
    </>
  );
}
