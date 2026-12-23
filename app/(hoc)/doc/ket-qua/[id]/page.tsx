import type { Metadata } from "next";
import { ResultPage } from "../../../_quiz/result-page";

export const metadata: Metadata = { title: "Kết quả bài đọc" };

export default function Page({ params }: { params: Promise<{ id: string }> }) {
  return <ResultPage section="doc" params={params} />;
}
