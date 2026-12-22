import type { SupabaseClient } from "@supabase/supabase-js";

export class BudgetExceededError extends Error {
  constructor() {
    super("Đã tới trần chi phí AI của tháng. Các phần không dùng AI vẫn học bình thường.");
    this.name = "BudgetExceededError";
  }
}

export type Usage = { costUsd: number; inputTokens: number; outputTokens: number };
export type BudgetStatus = { spent: number; warn: number; cap: number };

export async function getBudgetStatus(db: SupabaseClient): Promise<BudgetStatus> {
  const { data, error } = await db.rpc("budget_status").single<{
    spent_usd: number;
    warn_usd: number;
    cap_usd: number;
  }>();
  if (error) throw new Error(`Không đọc được chi phí AI: ${error.message}`);
  return { spent: Number(data.spent_usd), warn: Number(data.warn_usd), cap: Number(data.cap_usd) };
}

/**
 * Cách DUY NHẤT để gọi AI trả phí: giữ chỗ chi phí, gọi, rồi ghi chi phí thật.
 * estimateUsd phải là mức cao nhất lời gọi có thể tốn (tính theo max_tokens), để trần không bị vượt.
 */
export async function withBudget<T>(
  db: SupabaseClient,
  job: { task: string; provider: "claude" | "gemini"; model: string; estimateUsd: number },
  call: () => Promise<{ result: T; usage: Usage }>,
): Promise<T> {
  const { data: id, error } = await db.rpc("reserve_usage", {
    p_task: job.task,
    p_provider: job.provider,
    p_model: job.model,
    p_estimate_usd: job.estimateUsd,
  });
  // Không ghi được sổ thì không gọi AI.
  if (error) throw new Error(`Không giữ được chỗ chi phí: ${error.message}`);
  if (id === null) throw new BudgetExceededError();

  const settle = (usage: Usage) =>
    db.rpc("settle_usage", {
      p_id: id,
      p_actual_usd: usage.costUsd,
      p_input_tokens: usage.inputTokens,
      p_output_tokens: usage.outputTokens,
    });

  let outcome: { result: T; usage: Usage };
  try {
    outcome = await call();
  } catch (cause) {
    // Nhà cung cấp trả mã lỗi HTTP thì không tính tiền. Lỗi khác (đứt mạng, hết giờ) có thể
    // đã tính tiền, nên giữ nguyên mức ước tính.
    const status = (cause as { status?: unknown } | null)?.status;
    if (typeof status === "number" && status >= 400) {
      await settle({ costUsd: 0, inputTokens: 0, outputTokens: 0 });
    }
    throw cause;
  }
  // Không ghi được chi phí thật thì sổ vẫn giữ mức ước tính; không bỏ kết quả đã trả tiền.
  const { error: settleError } = await settle(outcome.usage);
  if (settleError) console.error("settle_usage", id, settleError.message);
  return outcome.result;
}
