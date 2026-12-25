import Link from "next/link";
import { formatBand } from "@/lib/dates";

export const SKILL_PAGES = { listening: "/nghe", reading: "/doc", writing: "/viet", speaking: "/noi" } as const;

const LOW = 4, HIGH = 9;
const at = (band: number) => `${((Math.min(HIGH, Math.max(LOW, band)) - LOW) / (HIGH - LOW)) * 100}%`;

/** Thước band: mỗi kỹ năng đang ở đâu so với vạch đích. */
export function BandRuler({ rows, target }: {
  rows: { label: string; band: number | null; href: string }[]; target: number;
}) {
  return (
    <div className="ruler" style={{ "--target": at(target) } as React.CSSProperties}>
      <div className="ruler-scale" aria-hidden>
        <span className="ruler-goal" style={{ left: at(target) }}>đích {formatBand(target)}</span>
      </div>
      <ul>
        {rows.map(({ label, band, href }) => (
          <li key={href}>
            <Link href={href}>{label}</Link>
            <div className="ruler-track" aria-hidden>
              {band !== null && <div className={band >= target ? "ruler-fill met" : "ruler-fill"} style={{ width: at(band) }} />}
            </div>
            <strong>{band === null ? "–" : formatBand(band)}</strong>
            <span className={band !== null && band < target ? "ruler-gap" : "ruler-gap long"}>
              {band === null ? "chưa có điểm" : band >= target ? "đã tới đích" : `còn ${formatBand(target - band)}`}
            </span>
          </li>
        ))}
      </ul>
      <div className="ruler-scale numbers" aria-hidden>
        {[4, 5, 6, 7, 8, 9].map((n) => <span key={n} style={{ left: at(n) }}>{n}</span>)}
      </div>
    </div>
  );
}
