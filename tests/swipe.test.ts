import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import { fitStroke, looksDone, pathLength, toPad } from "@/lib/swipe";

const medians = (char: string) => (JSON.parse(readFileSync(`public/hanzi/${char.codePointAt(0)!.toString(16)}.json`, "utf8")).medians as number[][][]).map((m) => toPad(m, 384));

test("cú vuốt nhỏ hơn, ở chỗ khác vẫn khớp đúng nét; vuốt ngược hoặc mới nửa nét gập thì chưa", () => {
  const strokes = medians("四");
  for (const median of strokes) {
    const swipe = median.map((p) => ({ x: 900 + p.x * 0.5, y: -40 + p.y * 0.5 }));
    expect(looksDone(swipe, median)).toBe(true);
    expect(fitStroke(swipe, median)[0]).toEqual(median[0]);
    expect(pathLength(fitStroke(swipe, median))).toBeCloseTo(pathLength(median), 3);
    expect(looksDone(swipe.toReversed(), median)).toBe(false);
  }
  const fold = strokes[1]; // nét ngang gập: mới xong phần ngang thì phải chờ tiếp
  const right = Math.max(...fold.map((p) => p.x));
  expect(looksDone(fold.slice(0, fold.findIndex((p) => p.x === right)), fold)).toBe(false);
});
