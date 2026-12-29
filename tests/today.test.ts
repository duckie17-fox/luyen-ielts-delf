import { expect, test } from "vitest";
import { examScores, pointsOf, verdict } from "@/lib/delf";
import { nextFrench } from "@/lib/french";
import { nextTopic, topicStatus, type ResultRow } from "@/lib/grammar/progress";
import { currentBand, weeklyMinutes, type Point } from "@/lib/progress";
import { CRITERIA, overallBand, SPEAKING_SETS, turnsOf, type SelfBands } from "@/lib/speaking";
import { isTet, planToday, type Main, type TodayInput } from "@/lib/today";

const task = (name: string) => ({ title: name, href: `/${name}`, minutes: 30 });
const next = Object.fromEntries(["listening", "reading", "writing", "speaking", "grammar"]
  .map((main) => [main, { part: task(main), whole: { ...task(`${main}-ca-de`), minutes: 75 } }])) as Record<Main, { part: ReturnType<typeof task>; whole: ReturnType<typeof task> }>;
const base: TodayInput = {
  today: "2027-01-12", examDate: "2027-04-03", dueErrors: 0, dueCards: 0, dueFrench: 0, dueHanzi: 0, minutesLeft: 300, points: [], tested: true,
  lastDone: {}, next, french: task("fr"),
};
const hrefs = (patch: Partial<TodayInput>) => planToday({ ...base, ...patch }).map((t) => t.href);
const point = (skill: Point["skill"], band: number): Point => ({ skill, band, date: "2027-01-10", source: "web", note: "" });

test("chưa có dữ liệu thì bắt đầu bằng thẻ mới, test đầu vào và tiếng Pháp", () => {
  expect(hrefs({ tested: false })).toEqual(["/tu-vung", "/dau-vao", "/fr", "/trung"]);
});

test("ôn lỗi tới hạn trước, kỹ năng bỏ lâu nhất làm việc chính", () => {
  const lastDone = { listening: "2027-01-11", reading: "2027-01-05", writing: "2027-01-10", speaking: "2027-01-09", grammar: "2027-01-08" };
  expect(hrefs({ dueErrors: 3, dueCards: 10, lastDone })).toEqual(["/so-loi", "/reading", "/fr", "/trung"]);
  // Viết thấp hơn 1,5 band nên tới lượt sớm hơn dù mới làm hai ngày trước.
  expect(hrefs({ lastDone, points: [point("reading", 8), point("writing", 6)] })[1]).toBe("/writing");
});

test("tiếng Trung: có từ tới hạn thì vẫn nhắc dù hôm nay đã học, thẻ Pháp tới hạn mở đúng bộ Pháp", () => {
  const chinese = (dueHanzi: number) => planToday({ ...base, dueHanzi, lastDone: { chinese: base.today } }).at(-1)!;
  expect([chinese(0).done, chinese(4).done, chinese(4).title]).toEqual([true, false, "Ôn 4 từ tiếng Trung"]);
  expect(hrefs({ dueCards: 5, dueFrench: 4 })[0]).toBe("/tu-vung?tieng=fr");
});

test("cuối tuần còn đủ giờ thì làm cả đề, đủ mục tiêu tuần thì thôi việc chính", () => {
  const lastDone = { listening: "2027-01-01" , reading: "2027-01-15", writing: "2027-01-15", speaking: "2027-01-15", grammar: "2027-01-15" };
  expect(hrefs({ today: "2027-01-16", lastDone })[1]).toBe("/listening-ca-de");
  expect(hrefs({ today: "2027-01-16", lastDone, minutesLeft: 40 })[1]).toBe("/listening");
  expect(hrefs({ lastDone, minutesLeft: 0 })).toEqual(["/tu-vung", "/fr", "/trung"]);
});

test("việc đã làm hôm nay được đánh dấu xong, không đổi sang việc khác", () => {
  const plan = planToday({ ...base, lastDone: { speaking: base.today, french: base.today }, minutesLeft: -10 });
  expect(plan.map((t) => [t.href, t.done])).toEqual([["/tu-vung", undefined], ["/speaking", true], ["/fr", true], ["/trung", false]]);
});

test("Tết chỉ ôn thẻ, ngày thi chỉ đọc bài ngày thi, thi xong thì học tiếng Pháp", () => {
  expect(isTet("2027-02-06")).toBe(true); // mùng 1 Tết Đinh Mùi
  expect(hrefs({ today: "2027-02-06" })).toEqual(["/tu-vung"]);
  expect(hrefs({ today: "2027-04-03" })).toEqual(["/bai-hoc/exam-day"]);
  expect(hrefs({ today: "2027-04-04" })).toEqual(["/tu-vung", "/fr", "/trung"]);
});

test("band hiện tại là trung bình ba điểm mới nhất, giờ học gộp theo tuần từ thứ Hai", () => {
  const points = [5, 6, 7, 8].map((band, i) => ({ ...point("reading", band), date: `2027-01-0${i + 1}` }));
  expect(currentBand(points.toReversed(), "reading")).toBe(7);
  expect(currentBand(points, "writing")).toBeNull();
  const weeks = weeklyMinutes([
    { studied_on: "2027-01-11", minutes: 30 }, { studied_on: "2027-01-12", minutes: 15 }, { studied_on: "2027-01-10", minutes: 60 },
    { studied_on: "2026-01-01", minutes: 999 },
  ], "2027-01-12", 3);
  expect(weeks).toEqual([{ monday: "2026-12-28", minutes: 0 }, { monday: "2027-01-04", minutes: 60 }, { monday: "2027-01-11", minutes: 45 }]);
});

const result = (kind: string, item_id: string, correct: number, total: number, detail = {}): ResultRow => ({ kind, item_id, correct, total, detail, created_at: "2027-01-01T00:00:00Z" });

test("ngữ pháp: học chủ điểm yếu trước, bài tập đè lên kết quả xếp mức", () => {
  const placement = result("placement", "en", 28, 32, { wrong: ["en-hedging", "en-passive"] });
  const status = topicStatus([placement], "en");
  expect(status.get("en-hedging")!.state).toBe("weak");
  expect(status.get("en-articles")!.state).toBe("known");
  const after = topicStatus([result("grammar", "en-hedging", 9, 12), result("grammar", "en-hedging", 5, 12), placement], "en");
  expect(after.get("en-hedging")).toEqual({ best: 9, total: 12, state: "passed" });
  expect(nextTopic(after, "en")!.id).toBe("en-passive");
  expect(nextTopic(topicStatus([], "fr"), "fr")!.level).toBe("A1");
});

test("tiếng Pháp bắt đầu từ bài học A1", () => {
  expect(nextFrench([], [], new Map())).toEqual({ title: "Tiếng Pháp: Pronunciation 1: u and ou", href: "/bai-hoc/fr-u-ou", minutes: 6 });
});

test("DELF: đỗ từ 50/100 và không phần nào dưới 5", () => {
  expect(pointsOf(20, 25)).toBe(20);
  const scores = (...points: (number | null)[]) => (["Nghe", "Đọc", "Viết", "Nói"] as const).map((part, i) => ({ part, points: points[i] }));
  expect(verdict(scores(20, 20, 20, null))).toBeNull();
  expect(verdict(scores(12.5, 12.5, 12.5, 12.5))).toEqual({ total: 50, passed: true });
  expect(verdict(scores(25, 25, 25, 4.5))!.passed).toBe(false);
  expect(examScores("A1", [], [result("delf", "a1-viet", 8, 10)])).toEqual(scores(null, null, 20, null));
});

test("bộ nói: đủ lượt hỏi, tự chấm làm tròn xuống", () => {
  for (const set of SPEAKING_SETS) {
    const turns = turnsOf(set, [1, 2, 3]);
    expect(turns.filter((turn) => turn.prepare)).toHaveLength(1);
    expect(turnsOf(set, [3])).toHaveLength(set.part3.questions.length);
  }
  const bands = (...list: number[]) => Object.fromEntries(CRITERIA.map((key, i) => [key, list[i]])) as SelfBands;
  expect(overallBand(bands(7, 7, 7, 6))).toBe(6.5);
  expect(overallBand(bands(7, 7, 7, 7))).toBe(7);
});
