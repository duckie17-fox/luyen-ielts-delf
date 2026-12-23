import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth";
import { placementItems } from "@/lib/grammar/content";
import { findPlacement } from "@/lib/grammar/topics";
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
      <div>
        <h1>Kiểm tra ngữ pháp: {placement.title}</h1>
        <p className="muted">Không biết thì bỏ qua, đừng đoán. Kết quả chỉ để chọn chủ điểm nên học trước.</p>
      </div>
      <section className="section narrow">
        <Placement key={placement.id} id={placement.id} lang={placement.id.slice(0, 2)} items={items} />
      </section>
    </>
  );
}
