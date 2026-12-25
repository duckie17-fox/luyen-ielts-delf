import { Bar } from "./bar";

/** Đang ở câu thứ mấy: số và thanh tiến độ. */
export function Steps({ at, of, name = "Câu", note }: { at: number; of: number; name?: string; note?: string }) {
  return (
    <div className="steps-line">
      <p className="muted">{name} {at + 1}/{of}{note && `, ${note}`}</p>
      <Bar value={at} max={of} label="Đã qua" />
    </div>
  );
}
