// USD cho mỗi triệu token, bảng giá Claude tháng 12/2026. Đổi model thì sửa ở đây.
export const PRICES = {
  "claude-opus-5-6": { input: 4, output: 20 },
  "claude-sonnet-5-6": { input: 2, output: 10 },
} as const;

export type PricedModel = keyof typeof PRICES;

export function costUsd(model: PricedModel, inputTokens: number, outputTokens: number): number {
  const price = PRICES[model];
  return (inputTokens * price.input + outputTokens * price.output) / 1_000_000;
}
