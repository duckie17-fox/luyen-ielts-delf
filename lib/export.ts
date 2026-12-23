import type { SupabaseClient } from "@supabase/supabase-js";

// Bảng mới có dữ liệu của người học phải thêm vào đây; tests/database.test.ts sẽ báo nếu quên.
export const EXPORT_TABLES = {
  settings: "user_id",
  study_log: "id",
  usage_costs: "id",
  writing_attempts: "id",
  errors: "id",
  quiz_attempts: "id",
  marks: "item_id",
  vocab_cards: "card_id",
  practice_results: "id",
  external_scores: "id",
} as const;

const PAGE = 1000; // Supabase trả tối đa 1000 dòng mỗi lần.

async function readAll(db: SupabaseClient, table: string, orderBy: string) {
  const rows: unknown[] = [];
  for (;;) {
    const { data, error } = await db
      .from(table)
      .select("*")
      .order(orderBy)
      .range(rows.length, rows.length + PAGE - 1);
    if (error) throw new Error(`Không xuất được bảng ${table}: ${error.message}`);
    rows.push(...data);
    if (data.length < PAGE) return rows;
  }
}

export async function exportAll(db: SupabaseClient) {
  const tables = await Promise.all(
    Object.entries(EXPORT_TABLES).map(async ([table, key]) => [table, await readAll(db, table, key)]),
  );
  return { version: 1, exported_at: new Date().toISOString(), tables: Object.fromEntries(tables) };
}
