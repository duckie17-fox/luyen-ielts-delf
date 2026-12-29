import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { cache } from "react";
import { mondayOf, todayInVietnam } from "./dates";
import { NOT_REVIEWED } from "./review";

const dueIn = (supabase: SupabaseClient, lang: string, today: string) =>
  supabase.from("vocab_cards").select("card_id", { count: "exact", head: true }).lte("due_on", today).like("card_id", `${lang}-%`);

/** Giờ học tuần này và số thẻ tới hạn. Thanh bên và trang Hôm nay dùng chung một lần đọc. */
export const readWeek = cache(async (supabase: SupabaseClient) => {
  const today = todayInVietnam();
  const [settings, log, errors, en, fr, zh] = await Promise.all([
    supabase.from("settings").select("exam_date, registration_due, hours_per_week, exported_at").maybeSingle(),
    supabase.from("study_log").select("minutes, studied_on").gte("studied_on", mondayOf(today)).lte("studied_on", today),
    supabase.from("errors").select("id", { count: "exact", head: true })
      .lte("due_on", today).not("category", "in", `(${NOT_REVIEWED.join(",")})`),
    dueIn(supabase, "en", today), dueIn(supabase, "fr", today), dueIn(supabase, "zh", today),
  ]);
  const error = settings.error ?? log.error ?? errors.error ?? en.error ?? fr.error ?? zh.error;
  if (error) throw new Error(`readWeek: ${error.message}`);
  return {
    settings: settings.data,
    log: log.data as { minutes: number; studied_on: string }[],
    goal: Number(settings.data?.hours_per_week ?? 8.5) * 60,
    done: log.data!.reduce((sum, row) => sum + row.minutes, 0),
    dueErrors: errors.count ?? 0,
    dueCards: (en.count ?? 0) + (fr.count ?? 0),
    dueFrench: fr.count ?? 0,
    dueHanzi: zh.count ?? 0,
  };
});
