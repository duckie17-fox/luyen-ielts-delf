"use client";

import { useState } from "react";
import { formatDate, formatMinutes } from "@/lib/dates";

const W = 520, H = 220, LEFT = 34, RIGHT = 8, TOP = 14, BOTTOM = 26;

/** Giờ học tám tuần gần nhất, vạch đứt là mục tiêu. */
export function HoursChart({ weeks, goal }: { weeks: { monday: string; minutes: number }[]; goal: number }) {
  const [active, setActive] = useState(weeks.length - 1);
  const most = Math.max(goal, ...weeks.map((week) => week.minutes)) / 60;
  const step = [1, 2, 4, 5, 10, 20].find((s) => most / s <= 5) ?? 40;
  const top = Math.ceil(most / step) * step;
  const y = (hours: number) => TOP + (H - TOP - BOTTOM) * (1 - hours / top);
  const band = (W - LEFT - RIGHT) / weeks.length;
  const shown = weeks[active];
  return (
    <figure className="hours own">
      <p className="readout"><strong>{formatMinutes(shown.minutes)}</strong> <span className="muted">tuần từ {formatDate(shown.monday)}</span></p>
      <div className="scroll">
        <svg viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Giờ học từng tuần" onPointerLeave={() => setActive(weeks.length - 1)}>
          {Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step).map((t) => (
            <g key={t}>
              <line className="grid" x1={LEFT} x2={W - RIGHT} y1={y(t)} y2={y(t)} />
              <text x={LEFT - 8} y={y(t) + 4} textAnchor="end">{t}</text>
            </g>
          ))}
          {weeks.map((week, i) => {
            const h = y(0) - y(week.minutes / 60), r = Math.min(4, h), left = LEFT + band * (i + 0.5) - 12;
            return (
              <g key={week.monday} tabIndex={0} role="img" onPointerEnter={() => setActive(i)} onFocus={() => setActive(i)}
                aria-label={`Tuần từ ${formatDate(week.monday)}: ${formatMinutes(week.minutes)}`}>
                <rect x={LEFT + band * i} y={TOP} width={band} height={H - TOP} fill="transparent" />
                {h > 0 && <path className="own" d={`M${left},${y(0)}v${-(h - r)}q0,${-r} ${r},${-r}h${24 - 2 * r}q${r},0 ${r},${r}v${h - r}z`} />}
                <text x={LEFT + band * (i + 0.5)} y={H - 8} textAnchor="middle">{formatDate(week.monday).slice(0, 5)}</text>
              </g>
            );
          })}
          <line className="target" x1={LEFT} x2={W - RIGHT} y1={y(goal / 60)} y2={y(goal / 60)} />
        </svg>
      </div>
      <figcaption className="muted">Số giờ, tính từ thứ Hai. Vạch đứt: mục tiêu {formatMinutes(goal)} mỗi tuần.</figcaption>
    </figure>
  );
}
