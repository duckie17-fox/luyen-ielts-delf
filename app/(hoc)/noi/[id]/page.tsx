import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { findSet } from "@/lib/speaking";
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
      <div>
        <p><Link href="/noi">Nói</Link></p>
        <h1>{set.topic}</h1>
      </div>
      <Practice key={set.id} set={set} />
    </>
  );
}
