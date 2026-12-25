"use client";

import { useState } from "react";
import { formatBand, formatDate } from "@/lib/dates";
import { SOURCES, type Point } from "@/lib/progress";

const W = 320, H = 170, LEFT = 26, RIGHT = 12, TOP = 14, BOTTOM = 24;
const time = (day: string) => Date.parse(`${day}T00:00:00Z`);

/** Band của một kỹ năng theo ngày. Chấm đặc là điểm từ đề thật hoặc đề thử, chấm rỗng là ước lượng. */
export function ScoreChart({ title, points, target }: { title: string; points: Point[]; target: number }) {
  const [active, setActive] = useState<number | null>(null);
  const shown = active === null ? points.at(-1) : points[active];
  const low = Math.min(4, Math.floor(Math.min(...points.map((p) => p.band))));
  const from = time(points[0]?.date ?? "2027-01-01"), to = time(points.at(-1)?.date ?? "2027-01-01");
  const x = (day: string) => LEFT + 8 + (W - LEFT - RIGHT - 16) * (to === from ? 0.5 : (time(day) - from) / (to - from));
  const y = (band: number) => TOP + (H - TOP - BOTTOM) * (1 - (band - low) / (9 - low));
  const ticks = Array.from({ length: 9 - low + 1 }, (_, i) => low + i).filter((t) => (9 - t) % 2 === 0 || low >= 6);

  return (
    <figure className="score-chart own">
      <h3>{title}</h3>
      {points.length === 0 ? <p className="muted">Chưa có điểm.</p> : (
        <>
          <p className="readout"><strong>{formatBand(shown!.band)}</strong> <span className="muted">{active === null && "lần gần nhất, "}{formatDate(shown!.date)}, {SOURCES[shown!.source]}</span></p>
          <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`${title}: band theo ngày, mục tiêu ${formatBand(target)}`} onPointerLeave={() => setActive(null)}>
            {ticks.map((t) => (
              <g key={t}>
                <line className="grid" x1={LEFT} x2={W - RIGHT} y1={y(t)} y2={y(t)} />
                <text x={LEFT - 8} y={y(t) + 4} textAnchor="end">{t}</text>
              </g>
            ))}
            <line className="target" x1={LEFT} x2={W - RIGHT} y1={y(target)} y2={y(target)} />
            <polyline className="line" points={points.map((p) => `${x(p.date)},${y(p.band)}`).join(" ")} />
            {points.map((point, i) => (
              <g key={i} tabIndex={0} role="img" onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)} onBlur={() => setActive(null)}
                aria-label={`${formatDate(point.date)}: ${formatBand(point.band)}, ${SOURCES[point.source]}`}>
                <circle className={point.source === "web" || point.source === "self" ? "dot hollow" : "dot"} cx={x(point.date)} cy={y(point.band)} r={active === i ? 6 : 4.5} />
                <circle cx={x(point.date)} cy={y(point.band)} r={12} fill="transparent" />
              </g>
            ))}
            <text x={x(points[0].date)} y={H - 6} textAnchor={to === from ? "middle" : "start"}>{formatDate(points[0].date).slice(0, 5)}</text>
            {to !== from && <text x={x(points.at(-1)!.date)} y={H - 6} textAnchor="end">{formatDate(points.at(-1)!.date).slice(0, 5)}</text>}
          </svg>
        </>
      )}
    </figure>
  );
}
