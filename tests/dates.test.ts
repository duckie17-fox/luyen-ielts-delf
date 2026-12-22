import { expect, test } from "vitest";
import { daysBetween, formatMinutes, isIsoDate, mondayOf, todayInVietnam } from "../lib/dates";

test("hôm nay tính theo giờ Việt Nam, không theo UTC", () => {
  expect(todayInVietnam(new Date("2026-12-31T16:59:00Z"))).toBe("2026-12-31");
  expect(todayInVietnam(new Date("2026-12-31T17:00:00Z"))).toBe("2027-01-01");
});

test("tuần bắt đầu từ thứ Hai, kể cả Chủ nhật và khi qua năm", () => {
  expect(mondayOf("2026-12-28")).toBe("2026-12-28");
  expect(mondayOf("2027-01-03")).toBe("2026-12-28");
});

test("đếm ngày, kiểm ngày, ghi giờ", () => {
  expect(daysBetween("2026-12-22", "2027-03-20")).toBe(88);
  expect(isIsoDate("2027-02-29")).toBe(false);
  expect(isIsoDate("2028-02-29")).toBe(true);
  expect(isIsoDate("")).toBe(false);
  expect([45, 60, 95].map(formatMinutes)).toEqual(["45 phút", "1 giờ", "1 giờ 35 phút"]);
});
