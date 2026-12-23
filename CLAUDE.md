# Web luyện IELTS và DELF

Website cá nhân, một người dùng. Đích: IELTS Academic 7.5, sau đó DELF B2 (học từ số 0). Đọc `task_plan.md` trước khi làm; cập nhật `progress.md` sau mỗi giai đoạn.

- Công nghệ: Next.js + TypeScript (Vercel Hobby), Supabase Free, Claude API chấm bài, giọng đọc tạo sẵn bằng Kokoro, Gemini API nghe ghi âm và tạo bài.
- Giao diện và giải thích bằng tiếng Việt; bài học bằng tiếng Anh hoặc tiếng Pháp.
- Khóa API chỉ ở server và biến môi trường, không commit. Mọi bảng bật Row Level Security.
- Mọi lời gọi AI phải ghi chi phí và dừng khi tới trần 9 USD/tháng.
- Phần sửa bài theo `content/correction-spec.md`. Điểm AI luôn ghi là ước lượng.
- Không chép đề Cambridge, IELTS.org hay FEI vào repo. Nguồn ngoài chỉ để link.
- Bài mới phải qua agent `exam-content-checker` trước khi nạp.
