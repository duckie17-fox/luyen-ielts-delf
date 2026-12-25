import type { Metadata } from "next";
import { DictationPage } from "../../../_chep/page";

export const metadata: Metadata = { title: "Nghe chép chính tả" };

export default function Page({ searchParams }: { searchParams: Promise<{ de?: string; phan?: string; luot?: string }> }) {
  return <DictationPage lang="fr" searchParams={searchParams} />;
}
