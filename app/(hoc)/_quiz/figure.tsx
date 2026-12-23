import type { Shape } from "@/lib/quiz/types";

const middle = ([x, y, w, h]: [number, number, number, number]) => ({ x: x + w / 2, y: y + h / 2 });

function Draw({ shape }: { shape: Shape }) {
  if ("path" in shape) return <polyline className="map-path" points={shape.path.map((p) => p.join(",")).join(" ")} />;
  if ("label" in shape) return <text x={shape.label[0]} y={shape.label[1]}>{shape.text}</text>;
  if ("north" in shape) {
    const [x, y] = shape.north;
    return <g><path className="map-north" d={`M${x} ${y - 16} l7 18 l-7 -5 l-7 5 z`} /><text x={x} y={y + 18}>N</text></g>;
  }
  if ("key" in shape) {
    const [x, y] = shape.key;
    return <g className="map-key"><circle cx={x} cy={y} r={15} /><text x={x} y={y}>{shape.text}</text></g>;
  }
  const box = "rect" in shape ? shape.rect : shape.water;
  const [x, y, width, height] = box;
  return (
    <g>
      <rect className={"rect" in shape ? "map-building" : "map-water"} x={x} y={y} width={width} height={height} rx={"rect" in shape ? 3 : 14} />
      {shape.text && <text {...middle(box)}>{shape.text}</text>}
    </g>
  );
}

/** Bản đồ vẽ từ dữ liệu. Đường đi nằm dưới, chữ và chữ cái nằm trên cùng. */
export function MapFigure({ figure }: { figure: Shape[] }) {
  const layer = (shape: Shape) => ("path" in shape ? 0 : "water" in shape || "rect" in shape ? 1 : 2);
  return (
    <figure className="scroll">
      <svg className="map" viewBox="0 0 640 420" role="img" aria-label="Bản đồ, các chữ cái là chỗ cần chọn">
        {[...figure].sort((a, b) => layer(a) - layer(b)).map((shape, i) => <Draw key={i} shape={shape} />)}
      </svg>
    </figure>
  );
}
