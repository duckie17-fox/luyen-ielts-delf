import type { Metadata } from "next";
import { ResultPage } from "../../../_quiz/result-page";

export const metadata: Metadata = { title: "Kết quả bài nghe" };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return <ResultPage section="nghe" params={params} />;
}
