import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { placementItems } from "@/lib/grammar/content";
import { findPlacement } from "@/lib/grammar/topics";
import { Head } from "../../head";
import { Placement } from "../drill";

export const metadata: Metadata = { title: "Kiểm tra ngữ pháp" };

export default async function PlacementPage({ searchParams }: { searchParams: Promise<{ bai?: string }> }) {
  await requireSession();
  const placement = findPlacement(String((await searchParams).bai ?? ""));
  if (!placement) notFound();
  // Đáp án không gửi xuống trình duyệt.
  const items = placementItems(placement.id).map(({ type, prompt, options, cue }) => ({ type, prompt, options, cue }));
  return (
    <>
      <Head title={`Kiểm tra ngữ pháp: ${placement.title}`} back={{ href: `/ngu-phap?tieng=${placement.id.slice(0, 2)}`, label: "Ngữ pháp" }}
        lead="Không biết thì bỏ qua, đừng đoán. Kết quả chỉ để chọn chủ điểm nên học trước." />
      <section className="section stage narrow">
        <Placement key={placement.id} id={placement.id} lang={placement.id.slice(0, 2)} items={items} />
      </section>
    </>
  );
}
