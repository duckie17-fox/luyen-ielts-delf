import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { DELF_TASKS, isReady, SELF_PARTS } from "@/lib/delf";
import { Speaking } from "./speaking";
import { WritingLoader } from "./writing";

export const metadata: Metadata = { title: "Viết và Nói DELF" };

export default async function DelfTaskPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  await requireSession();
  const { cap, phan } = await searchParams;
  if (!isReady(cap) || (phan !== "viet" && phan !== "noi")) notFound();
  const { writing, speaking } = DELF_TASKS[cap];
  return (
    <>
      <div>
        <p><Link href={`/delf?cap=${cap}`}>Tiếng Pháp {cap}</Link></p>
        <h1>DELF {cap}: {SELF_PARTS[phan]}</h1>
      </div>
      {phan === "viet" ? <WritingLoader level={cap} tasks={writing} /> : <Speaking level={cap} tasks={speaking} />}
    </>
  );
}
