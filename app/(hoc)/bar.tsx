/** Thanh mức độ. Không dùng thẻ meter vì mỗi trình duyệt vẽ một kiểu. */
export function Bar({ value, max, label, alert = false }: {
  value: number; max: number; label: string; alert?: boolean;
}) {
  const shown = Math.min(value, max);
  return (
    <div className="bar" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={max} aria-valuenow={shown}>
      <div className={alert ? "alert" : undefined} style={{ width: `${max > 0 ? (shown / max) * 100 : 0}%` }} />
    </div>
  );
}
