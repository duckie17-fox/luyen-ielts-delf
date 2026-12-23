// Chạy đúng các file migration trên Postgres thật (PGlite) với các vai trò giống Supabase.
import { readdirSync, readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { beforeEach, expect, test } from "vitest";
import { EXPORT_TABLES } from "../lib/export";

const ME = "11111111-1111-1111-1111-111111111111";
const OTHER = "22222222-2222-2222-2222-222222222222";
const MIGRATIONS = new URL("../supabase/migrations/", import.meta.url);
let db: PGlite;

/** Chạy một câu lệnh với vai trò của Data API. */
function as<T>(user: string | null, sql: string, params: unknown[] = []) {
  return db.transaction(async (tx) => {
    await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [user ?? ""]);
    await tx.exec(`set local role ${user ? "authenticated" : "anon"}`);
    return (await tx.query<T>(sql, params)).rows;
  });
}

const reserve = async (estimate: number, user = ME) =>
  (await as<{ id: number | null }>(user, "select public.reserve_usage('writing', 'claude', 'm', $1) as id", [estimate]))[0].id;
const spent = async (user = ME) =>
  Number((await as<{ spent_usd: string }>(user, "select spent_usd from public.budget_status()"))[0].spent_usd);

const submit = async () =>
  (await as<{ id: number }>(ME, `insert into public.writing_attempts (prompt_id, task, title, prompt, essay, words)
    values ('t1', 2, 'T', 'P', 'People is here.', 3) returning id`))[0].id;
const claim = async (id: number, user = ME) =>
  (await as<{ ok: boolean }>(user, "select public.claim_grading($1) as ok", [id]))[0].ok;
const saveFeedback = (id: number, user = ME) =>
  as(user, "select public.save_feedback($1, '{}', 6.5, 'm', 'r1', $2)", [id, JSON.stringify([{
    position: 0, category: "agreement", severity: "frequent", quote: "People is", fix: "People are",
    sentence: "People is here.", detail: { why: "w" },
  }])]);

beforeEach(async () => {
  db = new PGlite();
  await db.exec(`
    create role anon; create role authenticated;
    create schema auth;
    create table auth.users (id uuid primary key);
    insert into auth.users values ('${ME}'), ('${OTHER}');
    create function auth.uid() returns uuid language sql stable
      as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
    grant usage on schema auth, public to anon, authenticated;
    grant execute on function auth.uid() to anon, authenticated;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant execute on functions to anon, authenticated;
  `);
  for (const file of readdirSync(MIGRATIONS).sort()) {
    await db.exec(readFileSync(new URL(file, MIGRATIONS), "utf8"));
  }
});

test("mọi bảng bật RLS và có trong phần xuất dữ liệu", async () => {
  const { rows } = await db.query<{ name: string; rls: boolean }>(
    "select relname as name, relrowsecurity as rls from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r'",
  );
  expect(rows.filter((row) => !row.rls)).toEqual([]);
  expect(rows.map((row) => row.name).sort()).toEqual(Object.keys(EXPORT_TABLES).sort());
});

test("người chưa đăng nhập chỉ gọi được ping", async () => {
  for (const table of Object.keys(EXPORT_TABLES)) {
    await expect(as(null, `select * from public.${table}`)).rejects.toThrow(/permission denied/);
  }
  await expect(as(null, "select * from public.budget_status()")).rejects.toThrow(/permission denied/);
  expect(await as(null, "select public.ping()")).toHaveLength(1);
});

test("người khác không đọc, xóa hay ghi hộ được", async () => {
  await as(ME, "insert into public.study_log (studied_on, minutes, skill) values ('2026-12-22', 30, 'writing')");
  await as(ME, "insert into public.settings default values");
  await reserve(1);
  await saveFeedback(await submit());
  await as(ME, "insert into public.quiz_attempts (test_id, answers) values ('r1', '{\"1\": \"TRUE\"}')");
  await as(ME, "insert into public.marks (item_id, done) values ('en-01', true)");
  await as(ME, "insert into public.vocab_cards (card_id, box, due_on) values ('en-education-01', 1, '2027-01-01')");
  await as(ME, "insert into public.practice_results (kind, item_id, correct, total) values ('grammar', 'en-articles', 9, 12)");
  await as(ME, "insert into public.external_scores (exam, kind, taken_on, listening) values ('ielts', 'mock', '2027-01-01', 7.5)");
  for (const table of Object.keys(EXPORT_TABLES)) {
    expect(await as(OTHER, `select * from public.${table}`)).toEqual([]);
    expect(await as(ME, `select * from public.${table}`)).toHaveLength(1);
  }
  await as(OTHER, "delete from public.study_log");
  await as(OTHER, "delete from public.writing_attempts");
  await as(OTHER, "update public.errors set box = 5");
  await as(OTHER, "delete from public.quiz_attempts");
  await as(OTHER, "update public.marks set done = false");
  await as(OTHER, "update public.vocab_cards set box = 5");
  await as(OTHER, "delete from public.practice_results");
  await as(OTHER, "delete from public.external_scores");
  expect(await as(ME, "select 1 from public.practice_results")).toHaveLength(1);
  expect(await as(ME, "select 1 from public.external_scores")).toHaveLength(1);
  expect(await as(ME, "select 1 from public.vocab_cards where box = 1")).toHaveLength(1);
  expect(await as(ME, "select 1 from public.quiz_attempts")).toHaveLength(1);
  expect(await as(ME, "select 1 from public.marks where done")).toHaveLength(1);
  expect(await as(ME, "select 1 from public.writing_attempts")).toHaveLength(1);
  expect(await as(ME, "select 1 from public.errors where box = 0")).toHaveLength(1);
  expect(await as(ME, "select * from public.study_log")).toHaveLength(1);
  await expect(
    as(OTHER, "insert into public.study_log (user_id, studied_on, minutes, skill) values ($1, '2026-12-22', 30, 'writing')", [ME]),
  ).rejects.toThrow(/row-level security/);
});

test("vượt trần thì không giữ được chỗ", async () => {
  expect(await reserve(5)).not.toBeNull();
  expect(await reserve(4)).not.toBeNull();
  expect(await reserve(0.01)).toBeNull();
  expect(await spent()).toBe(9);
  expect(await reserve(9, OTHER)).not.toBeNull();
});

test("chốt chi phí thật trả lại phần giữ dư, và chỉ chốt được một lần", async () => {
  const id = await reserve(8);
  expect(await reserve(2)).toBeNull();
  const settle = (user: string) => as(user, "select public.settle_usage($1, 0.15, 5000, 7000)", [id]);
  await expect(settle(OTHER)).rejects.toThrow(/not found/);
  await settle(ME);
  expect(await spent()).toBe(0.15);
  await expect(settle(ME)).rejects.toThrow(/already settled/);
  expect(await reserve(2)).not.toBeNull();
});

test("tháng trước không tính vào tháng này", async () => {
  await reserve(9);
  await db.exec("update public.usage_costs set month = month - interval '1 month'");
  expect(await spent()).toBe(0);
  expect(await reserve(1)).not.toBeNull();
});

test("không xóa được sổ chi phí, không đặt trần quá 10 USD", async () => {
  await reserve(1);
  await expect(as(ME, "delete from public.usage_costs")).rejects.toThrow(/permission denied/);
  await expect(as(ME, "update public.usage_costs set estimate_usd = 0.01")).rejects.toThrow(/permission denied/);
  await expect(as(ME, "insert into public.settings (budget_cap_usd) values (50)")).rejects.toThrow(/check constraint/);
});

test("một bài chỉ có một lượt chấm; lượt treo quá 6 phút thì chấm lại được", async () => {
  const id = await submit();
  expect(await claim(id, OTHER)).toBe(false);
  expect(await claim(id)).toBe(true);
  expect(await claim(id)).toBe(false);
  await db.exec("update public.writing_attempts set grading_started_at = now() - interval '7 minutes'");
  expect(await claim(id)).toBe(true);
});

test("lưu điểm một lần, lỗi vào sổ và ôn từ ngày mai", async () => {
  const id = await submit();
  await expect(saveFeedback(id, OTHER)).rejects.toThrow(/not found/);
  await claim(id);
  await saveFeedback(id);
  await expect(saveFeedback(id)).rejects.toThrow(/already graded/);
  expect(await claim(id)).toBe(false);
  const errors = await as<{ quote: string; tomorrow: boolean }>(ME,
    "select quote, due_on = (now() at time zone 'Asia/Ho_Chi_Minh')::date + 1 as tomorrow from public.errors");
  expect(errors).toEqual([{ quote: "People is", tomorrow: true }]);
  await expect(as(ME, "update public.writing_attempts set essay = 'x'")).rejects.toThrow(/permission denied/);
  await as(ME, "delete from public.writing_attempts");
  expect(await as(ME, "select 1 from public.errors")).toEqual([]);
});

test("lượt làm bài không sửa được sau khi nộp", async () => {
  await as(ME, "insert into public.quiz_attempts (test_id, answers) values ('r1', '{}')");
  await expect(as(ME, "update public.quiz_attempts set answers = '{\"1\": \"TRUE\"}'")).rejects.toThrow(/permission denied/);
  await expect(as(ME, "insert into public.quiz_attempts (test_id, answers) values ('r1', '[]')")).rejects.toThrow(/check constraint/);
});

test("câu ngữ pháp làm sai vào Sổ lỗi một lần, làm sai lại thì đưa về đầu lịch ôn", async () => {
  const add = () => as(ME, `insert into public.errors (source, position, lang, category, severity, quote, fix, sentence, detail, due_on)
    values ('en-articles:3', 0, 'en', 'en-articles', 'minor', 'a', 'the', '___ sun', '{"why": "w"}', '2027-01-02')`);
  await add();
  await expect(add()).rejects.toThrow(/errors_source_once/);
  await as(ME, "update public.errors set box = 0, due_on = '2027-01-05' where source = 'en-articles:3'");
  expect(await as(ME, "select 1 from public.errors where due_on = '2027-01-05'")).toHaveLength(1);
  await expect(as(OTHER, `insert into public.errors (user_id, source, position, lang, category, severity, quote, fix, sentence, detail, due_on)
    values ('${ME}', 'en-articles:4', 0, 'en', 'en-articles', 'minor', 'a', 'the', 's', '{}', '2027-01-02')`)).rejects.toThrow(/row-level security/);
});

test("điểm nhập tay phải đúng thang và có ít nhất một kỹ năng", async () => {
  const add = (exam: string, reading: number | null) =>
    as(ME, "insert into public.external_scores (exam, kind, taken_on, reading) values ($1, 'mock', '2027-01-01', $2)", [exam, reading]);
  await expect(add("ielts", 9.5)).rejects.toThrow(/check constraint/);
  await expect(add("ielts", null)).rejects.toThrow(/check constraint/);
  await add("delf-a2", 21.5);
});
