# Web luyện IELTS và DELF

Website cá nhân, một người dùng. Học song song ba tiếng: tiếng Anh theo dạng đề IELTS Academic (mốc 7.5, chưa có kế hoạch đi thi), tiếng Pháp từ số 0 tới B2, tiếng Trung giao tiếp đời thường. Đọc `task_plan.md` trước khi làm; cập nhật `progress.md` sau mỗi giai đoạn.

- Công nghệ: Next.js + TypeScript (Vercel Hobby), Supabase Free, Claude API chấm bài, giọng đọc tạo sẵn bằng Kokoro, Gemini API nghe ghi âm và tạo bài.
- Giao diện bằng tiếng Việt. Giải thích tiếng Anh và tiếng Trung (kèm âm Hán Việt) bằng tiếng Việt; **giải thích tiếng Pháp bằng tiếng Anh**.
- Tiếng Trung dùng chữ giản thể, học viết từng nét bằng trackpad. Thêm từ mới thì chạy `scripts/hanzi/copy.mjs` và `scripts/audio/say.py`.
- Khóa API chỉ ở server và biến môi trường, không commit. Mọi bảng bật Row Level Security.
- Mọi lời gọi AI phải ghi chi phí và dừng khi tới trần 9 USD/tháng.
- Phần sửa bài theo `content/correction-spec.md`. Điểm AI luôn ghi là ước lượng.
- Không chép đề Cambridge, IELTS.org hay FEI vào repo. Nguồn ngoài chỉ để link.
- Bài mới phải qua agent `exam-content-checker` trước khi nạp.
