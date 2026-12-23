import type { Metadata } from "next";
import { ResultPage } from "../../../_quiz/result-page";

export const metadata: Metadata = { title: "Kết quả bài DELF" };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return <ResultPage section="delf" params={params} />;
}
