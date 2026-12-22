// USD cho mỗi triệu token, bảng giá Claude tháng 12/2026. Đổi model thì sửa ở đây.
export const PRICES = {
  "claude-opus-5-6": { input: 4, output: 20 },
  "claude-sonnet-5-6": { input: 2, output: 10 },
  // Model thay thế khi model chính từ chối trả lời, và mức tính cho model không có trong bảng.
  "claude-opus-5": { input: 5, output: 25 },
  "claude-opus-4-8": { input: 5, output: 25 },
  unknown: { input: 10, output: 50 },
} as const;

export type PricedModel = keyof typeof PRICES;

export function costUsd(model: PricedModel, inputTokens: number, outputTokens: number): number {
  const price = PRICES[model];
  return (inputTokens * price.input + outputTokens * price.output) / 1_000_000;
}

export const pricedModel = (model: string | null): PricedModel =>
  model !== null && Object.hasOwn(PRICES, model) ? (model as PricedModel) : "unknown";
