import { expect, test } from "vitest";
import { langOfPage, switchTo } from "@/lib/nav";

const at = (url: string) => { const { pathname, searchParams } = new URL(url, "http://x"); return langOfPage(pathname, searchParams); };

test("thanh bên nhận ra tiếng của trang đang mở", () => {
  expect(["/", "/tien-bo", "/cai-dat", "/so-loi", "/so-loi/them?tieng=fr"].map(at)).toEqual([null, null, null, null, null]);
  expect(["/nghe", "/nghe/chep", "/tu-vung", "/ngu-phap/en-articles", "/bai-hoc/reading", "/dau-vao", "/thu-vien"].every((url) => at(url) === "en")).toBe(true);
  expect(["/delf", "/delf/bai-tap?phan=viet", "/bai-hoc/fr-u-ou", "/ngu-phap/fr-y-en", "/ngu-phap/kiem-tra?bai=fr-a1", "/tu-vung?tieng=fr"].every((url) => at(url) === "fr")).toBe(true);
  expect(["/trung", "/trung/luyen/zh-food-01", "/bai-hoc/zh-tones"].every((url) => at(url) === "zh")).toBe(true);
});

test("đổi tiếng thì mở trang cùng loại nếu có", () => {
  expect([switchTo("fr", "/nghe/lam-bai"), switchTo("en", "/delf/noi"), switchTo("fr", "/tu-vung"), switchTo("en", "/ngu-phap/fr-y-en")])
    .toEqual(["/delf/nghe", "/noi", "/tu-vung?tieng=fr", "/ngu-phap"]);
  expect([switchTo("zh", "/doc"), switchTo("fr", "/"), switchTo("en", "/trung"), switchTo("fr", "/trung")]).toEqual(["/trung", "/delf", "/tu-vung", "/delf"]);
});
