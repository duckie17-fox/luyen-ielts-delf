import Link from "next/link";
import type { Task } from "@/lib/writing/prompts";

// Rút gọn từ content/lessons/writing-task-1.md và writing-task-2.md.
const TIPS: Record<Task, string[]> = {
  1: [
    "3 phút đọc số liệu, 14 phút viết, 3 phút soát.",
    "Mở bài một câu diễn đạt lại đề, rồi đoạn overview hai câu nêu xu hướng lớn, không kèm số.",
    "Hai đoạn chi tiết gom theo nhóm và so sánh, không đọc lần lượt từng số.",
    "Không nêu lý do hay ý kiến riêng.",
    "“increase by 10%” là tăng thêm 10%, “increase to 10%” là tăng tới 10%.",
  ],
  2: [
    "5 phút lập dàn ý: gạch từng phần của đề, chọn quan điểm, 2 ý chính, mỗi ý một lý do và một ví dụ.",
    "Mở bài 2 câu: diễn đạt lại đề và trả lời thẳng.",
    "Mỗi đoạn thân: câu chủ đề, vì sao, ví dụ cụ thể, nối lại câu hỏi. Khoảng 90–110 từ.",
    "Không mở mỗi câu bằng một từ nối, không bịa số liệu khảo sát.",
    "5 phút cuối soát động từ, số nhiều, mạo từ, giới từ.",
  ],
};

export function Tips({ task }: { task: Task | null }) {
  return (task ? [task] : ([1, 2] as const)).map((t) => (
    <details key={t}>
      <summary>Mẹo làm Task {t}</summary>
      <ul className="steps">{TIPS[t].map((tip) => <li key={tip}>{tip}</li>)}</ul>
      <p><Link href={`/bai-hoc/writing-task-${t}`} target="_blank">Mở bài học đầy đủ ở tab mới</Link></p>
    </details>
  ));
}
