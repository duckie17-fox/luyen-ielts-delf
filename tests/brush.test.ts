import { expect, test } from "vitest";
import { inkOf, settle, type Timed } from "@/lib/brush";

const line = (msPerStep: (i: number) => number, dx: number, dy: number): Timed[] => {
  let t = 0;
  return Array.from({ length: 40 }, (_, i) => ({ x: i * dx, y: i * dy, t: (t += msPerStep(i)) }));
};
const middle = (path: Timed[]) => inkOf(path, 384, 1)[30].w;

test("đi chậm thì đậm, lướt nhanh thì thanh, nét sổ đậm hơn nét ngang", () => {
  expect(middle(line(() => 30, 0, 6))).toBeGreaterThan(middle(line(() => 5, 0, 6)) * 1.8);
  expect(middle(line(() => 15, 0, 6))).toBeGreaterThan(middle(line(() => 15, 6, 0)) * 1.15);
});

test("hất tay ở cuối nét thì đuôi nhọn dần, dừng chậm thì đuôi vẫn đậm", () => {
  const flick = inkOf(line((i) => (i < 25 ? 24 : 4), 3, 6), 384, 1), stop = inkOf(line(() => 24, 3, 6), 384, 1);
  expect(flick.at(-1)!.w).toBeLessThan(flick[24].w * 0.6);
  expect(stop.at(-1)!.w).toBeGreaterThan(stop[24].w * 0.9);
});

test("nét xong nằm đúng đầu nét mẫu và giữ độ đậm của tay", () => {
  const ink = inkOf(line(() => 12, 0, 4), 384, 1), median = [{ x: 100, y: 50 }, { x: 100, y: 250 }];
  const done = settle(ink, median);
  expect([done[0].x, done[0].y]).toEqual([100, 50]);
  expect(done.at(-1)!.y).toBeCloseTo(250, 0);
  expect(done.at(-1)!.w).toBe(ink.at(-1)!.w);
});

test("hất tay thì đuôi nét xong nhọn hẳn, dù máy báo điểm dày ở đoạn đi chậm", () => {
  const ink = inkOf(line((i) => (i < 25 ? 24 : 4), 0, 6), 384, 1);
  const done = settle(ink, [{ x: 0, y: 0 }, { x: 0, y: 234 }]);
  expect(done.at(-1)!.w).toBeLessThan(Math.max(...done.map((p) => p.w)) * 0.15);
  expect(done[15].w).toBeGreaterThan(Math.max(...done.map((p) => p.w)) * 0.7);
});
