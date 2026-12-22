import type { SupabaseClient } from "@supabase/supabase-js";
import { expect, test, vi } from "vitest";
import { BudgetExceededError, withBudget } from "../lib/budget";
import { costUsd } from "../lib/pricing";

const job = { task: "writing", provider: "claude", model: "claude-opus-5-6", estimateUsd: 0.2 } as const;
const usage = { costUsd: 0.16, inputTokens: 5000, outputTokens: 7000 };

function fakeDb(reserved: { data: number | null; error: { message: string } | null }) {
  const rpc = vi.fn(async (name: string, args?: unknown) => {
    void args;
    return name === "reserve_usage" ? reserved : { data: null, error: null };
  });
  return { db: { rpc } as unknown as SupabaseClient, rpc };
}

test("tính tiền theo token", () => {
  expect(costUsd("claude-opus-5-6", 5000, 7000)).toBeCloseTo(0.16);
});

test("tới trần hoặc không ghi được sổ thì không gọi AI", async () => {
  const call = vi.fn();
  await expect(withBudget(fakeDb({ data: null, error: null }).db, job, call)).rejects.toThrow(BudgetExceededError);
  await expect(withBudget(fakeDb({ data: null, error: { message: "x" } }).db, job, call)).rejects.toThrow("chỗ chi phí");
  expect(call).not.toHaveBeenCalled();
});

test("gọi xong thì ghi chi phí thật", async () => {
  const { db, rpc } = fakeDb({ data: 7, error: null });
  await expect(withBudget(db, job, async () => ({ result: "ok", usage }))).resolves.toBe("ok");
  expect(rpc).toHaveBeenLastCalledWith("settle_usage", {
    p_id: 7, p_actual_usd: 0.16, p_input_tokens: 5000, p_output_tokens: 7000,
  });
});

test("nhà cung cấp báo lỗi thì hoàn chỗ; đứt mạng thì giữ mức ước tính", async () => {
  const refused = fakeDb({ data: 7, error: null });
  await expect(withBudget(refused.db, job, () => Promise.reject(Object.assign(new Error("529"), { status: 529 })))).rejects.toThrow("529");
  expect(refused.rpc).toHaveBeenLastCalledWith("settle_usage", expect.objectContaining({ p_actual_usd: 0 }));

  const dropped = fakeDb({ data: 7, error: null });
  await expect(withBudget(dropped.db, job, () => Promise.reject(new Error("socket")))).rejects.toThrow("socket");
  expect(dropped.rpc).toHaveBeenCalledTimes(1);
});
