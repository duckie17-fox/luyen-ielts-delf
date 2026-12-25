import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { formatBand } from "@/lib/dates";
import { TARGET } from "@/lib/progress";
import { correctFor } from "@/lib/quiz/grade";
import { audioOf } from "@/lib/quiz/keys";
import { partNumbers } from "@/lib/quiz/types";
import { SECTION_NAMES } from "./names";
import { attemptTitle, findQuiz, partName, pickParts, readPart, type Quiz } from "@/lib/quiz/tests";
import { Head } from "../head";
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
  const total = pickParts(test, part).flatMap(partNumbers).length;
  const goal = test.section === "delf" ? undefined
    : { band: formatBand(TARGET), correct: correctFor(test.section, TARGET, total), exact: total >= 15 };
  return (
    <>
      <Head title={attemptTitle(test, part)} back={{ href: `/${test.section}`, label: SECTION_NAMES[test.section] }} />
      <RunnerLoader
        key={`${test.id}-${part}-${practice}`} title={attemptTitle(test, part)} testId={test.id} part={part} parts={pickParts(test, part)} lang={test.lang}
        partName={partName(test)} practice={practice} tracks={tracks} goal={goal}
        limit={tracks ? Math.round(tracks.reduce((sum, track) => sum + track.seconds, 0) / 60) + 2
          : part === null ? test.minutes.full : test.minutes.part}
      />
    </>
  );
}
