import type { Metadata } from "next";
import { SectionPage } from "../_quiz/section-page";

export const metadata: Metadata = { title: "Nghe" };

export default function Page() {
  return <SectionPage section="nghe" />;
}
