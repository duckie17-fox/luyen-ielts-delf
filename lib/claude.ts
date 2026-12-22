import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { z } from "zod";
import { withBudget, type Usage } from "./budget";
import { costUsd, PRICES, pricedModel, type PricedModel } from "./pricing";

export const hasClaudeKey = () => Boolean(process.env.ANTHROPIC_API_KEY);

/** Lỗi có lời giải thích để hiện thẳng cho người học. */
export class ClaudeError extends Error {}

/** Mỗi lượt model chạy có giá riêng, vì model thay thế đắt hơn model chính. */
export function usageOf(message: Pick<Anthropic.Beta.BetaMessage, "model" | "usage">): Usage {
  const runs = message.usage.iterations?.length
    ? message.usage.iterations.map((run) => ({ ...run, model: "model" in run ? run.model : null }))
    : [{ ...message.usage, model: message.model }];
  let total = 0, inputTokens = 0, outputTokens = 0;
  for (const run of runs) {
    const input =
      run.input_tokens + (run.cache_creation_input_tokens ?? 0) + (run.cache_read_input_tokens ?? 0);
    total += costUsd(pricedModel(run.model ?? message.model), input, run.output_tokens);
    inputTokens += input;
    outputTokens += run.output_tokens;
  }
  return { costUsd: total, inputTokens, outputTokens };
}

/** Gọi Claude, trả về dữ liệu đúng schema. Chi phí được giữ chỗ trước và ghi lại sau. */
export async function askClaude<Schema extends z.ZodType>(
  db: SupabaseClient,
  job: {
    task: string;
    model: Exclude<PricedModel, "unknown">;
    effort: "low" | "medium" | "high";
    maxTokens: number;
    system: string;
    prompt: string;
    schema: Schema;
  },
): Promise<{ data: z.infer<Schema>; model: string }> {
  const { type, schema } = betaZodOutputFormat(job.schema);
  // Giữ chỗ theo giá model thay thế; 2 ký tự một token là ước lượng dư.
  const fallback = PRICES["claude-opus-5"];
  const inputTokens = Math.ceil((job.system.length + job.prompt.length + JSON.stringify(schema).length) / 2);
  const estimateUsd = (inputTokens * fallback.input + job.maxTokens * fallback.output) / 1_000_000;

  let message: Anthropic.Beta.BetaMessage;
  try {
    message = await withBudget(
      db,
      { task: job.task, provider: "claude", model: job.model, estimateUsd },
      async () => {
        // Không tự gọi lại: lần gọi bị đứt có thể đã tính tiền.
        const client = new Anthropic({ maxRetries: 0 });
        const result = await client.beta.messages
          .stream(
            {
              model: job.model,
              max_tokens: job.maxTokens,
              output_config: { effort: job.effort, format: { type, schema } },
              betas: ["server-side-fallback-2026-07-01"],
              fallbacks: "default",
              system: job.system,
              messages: [{ role: "user", content: job.prompt }],
            },
            { signal: AbortSignal.timeout(280_000) }, // Vercel dừng hàm ở 300 giây
          )
          .finalMessage();
        return { result, usage: usageOf(result) };
      },
    );
  } catch (cause) {
    if (cause instanceof Anthropic.APIError) {
      console.error("Claude API", cause.status, cause.message);
      if (cause instanceof Anthropic.AuthenticationError)
        throw new ClaudeError("Khóa Claude API không đúng. Kiểm tra ANTHROPIC_API_KEY.");
      if (cause.status === 429 || (cause.status ?? 0) >= 500)
        throw new ClaudeError("Claude đang quá tải. Thử lại sau vài phút.");
      if (cause.status !== undefined)
        throw new ClaudeError(`Claude không nhận yêu cầu (mã ${cause.status}). Kiểm tra số dư ở Claude Console.`);
      throw new ClaudeError("Mất kết nối với Claude giữa chừng. Thử lại sau vài phút.");
    }
    throw cause;
  }

  if (message.stop_reason === "refusal")
    throw new ClaudeError("Claude từ chối nội dung này. Thử lại với đề hoặc bài khác.");
  if (message.stop_reason !== "end_turn") {
    console.error("Claude stop_reason", message.stop_reason);
    throw new ClaudeError("Claude trả lời chưa trọn vẹn. Thử lại lần nữa.");
  }
  const text = message.content.findLast((block) => block.type === "text")?.text ?? "";
  try {
    return { data: job.schema.parse(JSON.parse(text)), model: message.model };
  } catch (cause) {
    console.error("Claude output", cause);
    throw new ClaudeError("Claude trả lời sai định dạng. Thử lại lần nữa.");
  }
}
