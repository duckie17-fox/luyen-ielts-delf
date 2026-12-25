import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { findSet } from "@/lib/speaking";
import { splitTitle } from "@/lib/titles";
import { Head } from "../../head";
import { Practice } from "./practice";

type Params = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  return { title: findSet((await params).id)?.topic };
}

export default async function SpeakingSetPage({ params }: Params) {
  await requireSession();
  const set = findSet((await params).id);
  if (!set) notFound();
  return (
    <>
      <Head title={splitTitle(set.topic)[1]} back={{ href: "/noi", label: "IELTS Nói" }} lead={<span lang="en">{set.part2.card}</span>} />
      <Practice key={set.id} set={set} />
    </>
  );
}
