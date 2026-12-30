export type Point = { x: number; y: number };

const lengthOf = (points: Point[]) => points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p.x - points[i].x, p.y - points[i].y), 0);
export { lengthOf as pathLength };

/** Đường giữa của nét (hệ 1024, trục y hướng lên) đổi sang điểm ảnh trong ô, đúng cách hanzi-writer đặt chữ. */
export function toPad(median: number[][], size: number): Point[] {
  const pad = size / 16, scale = (size - 2 * pad) / 1024;
  return median.map(([x, y]) => ({ x: pad + x * scale, y: size - pad - (y + 124) * scale }));
}

/** Cú vuốt to nhỏ tùy tay và tùy độ nhạy trackpad, nên đặt về đầu nét và co giãn cho dài bằng nét, trong giới hạn. */
export function fitStroke(path: Point[], median: Point[]): Point[] {
  const scale = Math.min(3, Math.max(0.35, lengthOf(median) / Math.max(1, lengthOf(path))));
  return path.map((p) => ({ x: median[0].x + (p.x - path[0].x) * scale, y: median[0].y + (p.y - path[0].y) * scale }));
}

export function resample(points: Point[], count: number): Point[] {
  const step = lengthOf(points) / (count - 1);
  const result = [points[0]];
  let passed = 0;
  for (let i = 1; i < points.length; i++) {
    const from = points[i - 1], to = points[i], long = Math.hypot(to.x - from.x, to.y - from.y);
    while (long > 0 && result.length < count - 1 && passed + long >= step * result.length) {
      const t = (step * result.length - passed) / long;
      result.push({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t });
    }
    passed += long;
  }
  while (result.length < count) result.push(points.at(-1)!);
  return result;
}

/** Cú vuốt đã ra dáng nét này chưa. Chỉ dùng để biết nét xong sớm; đúng sai vẫn do hanzi-writer chấm. */
export function looksDone(path: Point[], median: Point[]): boolean {
  if (path.length < 2) return false;
  const a = resample(fitStroke(path, median), 16), b = resample(median, 16);
  const away = a.reduce((sum, p, i) => sum + Math.hypot(p.x - b[i].x, p.y - b[i].y), 0) / a.length;
  return away < lengthOf(median) * 0.14;
}
