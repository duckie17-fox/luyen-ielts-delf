import type { Metadata } from "next";
import { SectionPage } from "../_quiz/section-page";

export const metadata: Metadata = { title: "Đọc" };

export default function Page() {
  return <SectionPage section="doc" />;
}
