const TIME_ZONE = "Asia/Ho_Chi_Minh";
const DAY = 86_400_000;

/** Ngày hôm nay ở Việt Nam, dạng YYYY-MM-DD. Server chạy giờ UTC nên không dùng new Date() trực tiếp. */
export function todayInVietnam(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE }).format(now);
}

const toUtc = (iso: string) => Date.parse(`${iso}T00:00:00Z`);

/** Thứ Hai của tuần chứa ngày đã cho. */
export function mondayOf(iso: string): string {
  const weekday = (new Date(toUtc(iso)).getUTCDay() + 6) % 7;
  return new Date(toUtc(iso) - weekday * DAY).toISOString().slice(0, 10);
}

export const addDays = (iso: string, days: number) =>
  new Date(toUtc(iso) + days * DAY).toISOString().slice(0, 10);

export const daysBetween = (from: string, to: string) => Math.round((toUtc(to) - toUtc(from)) / DAY);

export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const time = toUtc(value);
  return !Number.isNaN(time) && new Date(time).toISOString().startsWith(value);
}

export const formatDate = (iso: string) => iso.split("-").reverse().join("/");

export function formatMinutes(total: number): string {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) return `${minutes} phút`;
  return minutes === 0 ? `${hours} giờ` : `${hours} giờ ${minutes} phút`;
}

export const dayInVietnam = (timestamp: string) => formatDate(todayInVietnam(new Date(timestamp)));
export const formatBand = (band: number) => band.toFixed(1).replace(".", ",");
