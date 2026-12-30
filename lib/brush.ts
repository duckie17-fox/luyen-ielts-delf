import { fitStroke, resample, type Point } from "./swipe";

export type Timed = Point & { t: number };
export type Ink = Point & { w: number };
export const POINTS = 40;

/**
 * Độ đậm của mực theo nhịp tay, như bút lông: chậm thì đậm, lướt nhanh thì thanh.
 * Nét sổ đậm hơn nét ngang; đầu nét có một nhịp ấn bút. scale đổi quãng vuốt sang điểm ảnh trong ô.
 */
export function inkOf(path: Timed[], size: number, scale: number): Ink[] {
  const full = size * 0.1, fast = size / 620; // điểm ảnh mỗi mili giây
  let speed = 0, walked = 0, width = 0;
  return path.map((p, i) => {
    const from = path[Math.max(0, i - 1)];
    const dx = p.x - from.x, dy = p.y - from.y, step = Math.hypot(dx, dy) * scale;
    const time = Math.min(60, Math.max(4, p.t - from.t));
    speed += (step / time - speed) * Math.min(1, time / 45); // làm mượt trong khoảng 45 ms cho nét khỏi răng cưa
    walked += step;
    const slope = step > 0 ? Math.abs(dy) / Math.hypot(dx, dy) : 0.5;
    const press = 0.72 + 0.45 * Math.min(1, walked / full) - 0.17 * Math.min(1, Math.max(0, walked / full - 1));
    const aim = full * (0.22 + 0.86 * Math.exp(-speed / fast)) * (0.84 + 0.26 * slope) * press;
    width = i === 0 ? aim : width + (aim - width) * Math.min(1, 0.12 + step / full);
    return { x: p.x, y: p.y, w: width };
  });
}

/** Chia lại nét thành các điểm cách đều theo quãng đường, giữ độ đậm đúng chỗ. */
export function evenly(ink: Ink[], count: number): Ink[] {
  const along = [0];
  for (let i = 1; i < ink.length; i++) along.push(along[i - 1] + Math.hypot(ink[i].x - ink[i - 1].x, ink[i].y - ink[i - 1].y));
  let i = 0;
  return resample(ink, count).map((p, k) => {
    const at = (along.at(-1)! * k) / (count - 1);
    while (i < ink.length - 2 && along[i + 1] < at) i++;
    const t = Math.min(1, (at - along[i]) / Math.max(0.001, along[i + 1] - along[i]));
    return { ...p, w: k === count - 1 ? ink.at(-1)!.w : ink[i].w + (ink[i + 1].w - ink[i].w) * t };
  });
}

/** Tay còn đang lướt nhanh lúc nhấc lên thì đuôi nét vuốt nhọn; dừng rồi mới nhấc thì đuôi tròn. */
function taper(ink: Ink[]): Ink[] {
  const thickest = Math.max(...ink.map((p) => p.w));
  const flick = Math.min(1, Math.max(0, (0.75 - ink.at(-1)!.w / thickest) / 0.3));
  return ink.map((p, i) => {
    const tail = Math.max(0, (i / (ink.length - 1) - 0.6) / 0.4);
    return { ...p, w: p.w * (1 - 0.88 * flick * tail ** 1.4) };
  });
}

/** Nét đã xong: đưa về đúng chỗ trong chữ, nắn nhẹ theo nét mẫu nhưng vẫn là nét tay của người viết. */
export function settle(ink: Ink[], median: Point[]): Ink[] {
  const even = evenly(ink, POINTS), mine = fitStroke(even, median), model = resample(median, POINTS);
  return taper(mine.map((p, i) => ({ x: p.x + (model[i].x - p.x) * 0.4, y: p.y + (model[i].y - p.y) * 0.4, w: even[i].w })));
}

/** Đóng dấu đầu bút hình bầu dục nghiêng dọc theo nét, đủ dày để liền mực. */
export function paint(pen: CanvasRenderingContext2D, ink: Ink[]) {
  const stamp = (x: number, y: number, w: number) => {
    pen.beginPath();
    pen.ellipse(x, y, w / 2, w * 0.4, -Math.PI / 4, 0, Math.PI * 2);
    pen.fill();
  };
  if (ink[0]) stamp(ink[0].x, ink[0].y, ink[0].w);
  for (let i = 1; i < ink.length; i++) {
    const a = ink[i - 1], b = ink[i], before = ink[i - 2] ?? a, after = ink[i + 1] ?? b;
    const steps = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 1.2));
    for (let k = 1; k <= steps; k++) {
      const t = k / steps, t2 = t * t, t3 = t2 * t;
      // Catmull-Rom: nối các điểm bằng đường cong thay cho đoạn thẳng.
      const curve = (p0: number, p1: number, p2: number, p3: number) =>
        0.5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (3 * p1 - p0 - 3 * p2 + p3) * t3);
      stamp(curve(before.x, a.x, b.x, after.x), curve(before.y, a.y, b.y, after.y), a.w + (b.w - a.w) * t);
    }
  }
}

/** Tiếng bút quẹt giấy, to dần theo tốc độ tay. Trả về hàm báo tốc độ (0 tới 1) và hàm tắt. */
export function brushSound() {
  const audio = new AudioContext();
  const noise = audio.createBuffer(1, audio.sampleRate, audio.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const source = new AudioBufferSourceNode(audio, { buffer: noise, loop: true });
  const tone = new BiquadFilterNode(audio, { type: "bandpass", frequency: 1400, Q: 0.6 });
  const volume = new GainNode(audio, { gain: 0 });
  source.connect(tone).connect(volume).connect(audio.destination);
  source.start();
  return {
    move(speed: number) {
      volume.gain.setTargetAtTime(speed * 0.07, audio.currentTime, speed ? 0.02 : 0.05);
      tone.frequency.setTargetAtTime(900 + speed * 1500, audio.currentTime, 0.03);
    },
    stop() { void audio.close(); },
  };
}
