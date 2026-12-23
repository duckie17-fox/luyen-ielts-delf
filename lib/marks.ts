import type { SupabaseClient } from "@supabase/supabase-js";

export type Mark = { item_id: string; done: boolean; note: string };

export async function readMarks(supabase: SupabaseClient): Promise<Map<string, Mark>> {
  const { data, error } = await supabase
    .from("marks").select("item_id, done, note").overrideTypes<Mark[], { merge: false }>();
  if (error) throw new Error(`readMarks: ${error.message}`);
  return new Map(data.map((mark) => [mark.item_id, mark]));
}
