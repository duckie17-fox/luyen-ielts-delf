import type { Figure as FigureData } from "@/lib/writing/prompts";

const W = 520, H = 290, LEFT = 44, TOP = 12, BOTTOM = 30;

/** Thang tròn số: 45 → 50, 365 → 400. */
function scale(max: number) {
  const step = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].find((s) => max / s <= 5) ?? max / 5;
  const top = Math.ceil(max / step) * step;
  return { top, ticks: Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step) };
}

function DataTable({ data }: { data: Extract<FigureData, { categories: string[] }> }) {
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr><th scope="col">{data.unit}</th>{data.categories.map((c) => <th scope="col" key={c}>{c}</th>)}</tr>
        </thead>
        <tbody>
          {data.series.map((s) => (
            <tr key={s.name}><th scope="row">{s.name}</th>{s.values.map((v, i) => <td key={i}>{v}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function Figure({ data }: { data: FigureData }) {
  if (data.kind === "process") {
    return <ol className="steps">{data.steps.map((step) => <li key={step}>{step}</li>)}</ol>;
  }
  if (data.kind === "table") return <DataTable data={data} />;

  const { categories, series, unit, kind } = data;
  const right = kind === "line" ? 100 : 8;
  const { top, ticks } = scale(Math.max(...series.flatMap((s) => s.values)));
  const y = (value: number) => TOP + (H - TOP - BOTTOM) * (1 - value / top);
  const plot = W - LEFT - right;
  const band = plot / categories.length;
  const bar = Math.min(22, (band * 0.7) / series.length);
  const x = (i: number) =>
    kind === "line" ? LEFT + 10 + (i * (plot - 20)) / (categories.length - 1) : LEFT + band * (i + 0.5);

  return (
    <figure>
      <ul className="legend">
        {series.map((s, k) => <li key={s.name}><i className={`key s${k + 1}`} />{s.name}</li>)}
      </ul>
      <div className="scroll">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Biểu đồ của đề, số liệu có trong bảng bên dưới">
          {ticks.map((t) => (
            <g key={t}>
              <line className="grid" x1={LEFT} x2={W - right} y1={y(t)} y2={y(t)} />
              <text x={LEFT - 8} y={y(t) + 4} textAnchor="end">{t}</text>
            </g>
          ))}
          {categories.map((c, i) => <text key={c} x={x(i)} y={H - 8} textAnchor="middle">{c}</text>)}
          {kind === "bar" && series.map((s, k) => s.values.map((v, i) => {
            const left = x(i) + (k - series.length / 2) * bar + 1, w = bar - 2, h = y(0) - y(v);
            const r = Math.min(4, h);
            return (
              <path key={`${k}-${i}`} className={`s${k + 1}`}
                d={`M${left},${y(0)}v${-(h - r)}q0,${-r} ${r},${-r}h${w - 2 * r}q${r},0 ${r},${r}v${h - r}z`}>
                <title>{`${categories[i]}, ${s.name}: ${v} ${unit}`}</title>
              </path>
            );
          }))}
          {kind === "line" && series.map((s, k) => (
            <g key={s.name}>
              <polyline className={`line s${k + 1}`} points={s.values.map((v, i) => `${x(i)},${y(v)}`).join(" ")} />
              {s.values.map((v, i) => (
                <g key={i}>
                  <circle className={`dot s${k + 1}`} cx={x(i)} cy={y(v)} r={5} />
                  <circle cx={x(i)} cy={y(v)} r={14} fill="transparent">
                    <title>{`${categories[i]}, ${s.name}: ${v} ${unit}`}</title>
                  </circle>
                </g>
              ))}
              <text x={W - right + 4} y={y(s.values.at(-1)!) + 4}>{s.name}</text>
            </g>
          ))}
        </svg>
      </div>
      <figcaption className="muted">Đơn vị: {unit}. Số liệu là giả định.</figcaption>
      <details><summary>Xem số liệu dạng bảng</summary><DataTable data={data} /></details>
    </figure>
  );
}
