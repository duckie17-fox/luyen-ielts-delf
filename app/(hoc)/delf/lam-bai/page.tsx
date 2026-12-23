import type { Metadata } from "next";
import { TakePage } from "../../_quiz/take-page";

export const metadata: Metadata = { title: "Làm bài DELF" };

export default function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <TakePage section="delf" searchParams={searchParams} />;
}
