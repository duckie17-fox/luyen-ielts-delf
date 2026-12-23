import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { todayInVietnam } from "./dates";
import { externalPoints, type ExternalScore, type Point } from "./progress";
import { readAttempts } from "./quiz/attempts";
import { findSet } from "./speaking";

/** Mọi điểm IELTS đã có: đề làm trên web, bài viết đã chấm, điểm nhập tay. */
export async function readProgress(supabase: SupabaseClient) {
  const [attempts, writing, external, spoken] = await Promise.all([
    readAttempts(supabase),
    supabase.from("writing_attempts").select("prompt_id, title, band, created_at").order("id", { ascending: false }).limit(200)
      .overrideTypes<{ prompt_id: string; title: string; band: number | null; created_at: string }[], { merge: false }>(),
    supabase.from("external_scores").select("id, exam, kind, taken_on, listening, reading, writing, speaking, note")
      .order("taken_on", { ascending: false }).order("id", { ascending: false })
      .overrideTypes<ExternalScore[], { merge: false }>(),
    supabase.from("practice_results").select("item_id, detail, created_at").eq("kind", "speaking").order("id", { ascending: false }).limit(200)
      .overrideTypes<{ item_id: string; detail: { band: number }; created_at: string }[], { merge: false }>(),
  ]);
  const error = writing.error ?? external.error ?? spoken.error;
  if (error) throw new Error(`readProgress: ${error.message}`);

  const day = (timestamp: string) => todayInVietnam(new Date(timestamp));
  const points: Point[] = [
    ...attempts.flatMap(({ band, test, created_at }) => band === null ? [] : [{
      skill: test.section === "doc" ? "reading" as const : "listening" as const,
      date: day(created_at), band, source: "web" as const, note: test.title,
    }]),
    ...writing.data!.flatMap(({ band, title, created_at }) => band === null ? [] : [{
      skill: "writing" as const, date: day(created_at), band: Number(band), source: "web" as const, note: title,
    }]),
    ...spoken.data!.map(({ item_id, detail, created_at }) => ({
      skill: "speaking" as const, date: day(created_at), band: detail.band, source: "self" as const, note: findSet(item_id)?.topic ?? "",
    })),
    ...externalPoints(external.data!),
  ];
  return { attempts, writing: writing.data!, external: external.data!, points };
}
