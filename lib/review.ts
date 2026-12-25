import { addDays } from "./dates";

const STEPS = [1, 3, 7, 21, 60]; // ngày

/** Ôn cách quãng: đúng thì giãn thêm một bậc, sai thì về đầu và ôn lại ngày mai. */
export function nextReview(box: number, correct: boolean, today: string) {
  if (!correct) return { box: 0, due_on: addDays(today, 1) };
  const next = Math.min(box + 1, STEPS.length);
  return { box: next, due_on: addDays(today, STEPS[next - 1]) };
}

// Lỗi lập luận không có một đáp án duy nhất nên không đưa vào ôn bằng cách gõ lại.
export const NOT_REVIEWED = ["logic", "cohesion"];

/** Ngày ôn của lỗi người học đã bỏ khỏi lịch. Vẫn giữ trong danh sách và thống kê. */
export const STOPPED = "2999-01-01";
