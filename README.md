# Học Tiếng: Anh, Pháp, Trung

Website tự học của một người dùng: IELTS Academic và tiếng Pháp. Kế hoạch ở [task_plan.md](task_plan.md), nhật ký ở [progress.md](progress.md).

## Đưa web lên mạng

Làm một lần. Tên nút trên Supabase và Vercel có thể khác chút so với dưới đây.

### 1. Supabase (dữ liệu và đăng nhập)

1. Tạo **project mới**, gói Free, vùng **Southeast Asia (Singapore)**. Không dùng chung với project đang có.
2. **Authentication > Sign In / Providers:** tắt **Allow new users to sign up**. Làm bước này trước bước 3.
3. **Authentication > Users > Add user:** tạo tài khoản với email của mình, mật khẩu từ 10 ký tự, chọn tự xác nhận email.
4. **SQL Editor:** mở từng file trong `supabase/migrations/` theo thứ tự tên, dán vào và bấm Run. Mỗi file chỉ chạy một lần; lần sau cập nhật web thì chỉ chạy file mới.
5. **Project Settings > API Keys:** chép **Project URL** và **Publishable key**. Web không cần secret key, đừng đưa khóa đó cho ai.

### 2. Render (chạy web, đang dùng)

1. [Render](https://dashboard.render.com) > **New > Web Service**, chọn repo này, nhánh `main`, gói Free.
2. Build Command: `npm ci --include=dev && npm run build`. Start Command: `npm start`.
3. Thêm 3 biến môi trường: `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `ALLOWED_EMAIL`. Tên không có `NEXT_PUBLIC_` ở đầu.

Gói Free ngủ sau 15 phút không dùng, mở lại mất khoảng một phút. Không có lịch giữ kết nối như trên Vercel, nên cần vào web ít nhất mỗi tuần một lần để Supabase miễn phí không tạm dừng.

### 2b. Vercel (thay cho Render, chưa dùng)

Gói Hobby chỉ deploy repo riêng tư khi người tạo commit là chủ tài khoản, nên commit do Claude tạo có thể bị chặn.


1. Gộp nhánh này vào `main` trên GitHub.
2. **Add New > Project**, chọn repo `luyen-ielts-delf`, gói Hobby.
3. Thêm các biến môi trường trong [.env.example](.env.example), rồi bấm Deploy. `CRON_SECRET` là chuỗi ngẫu nhiên tự đặt, từ 16 ký tự.

### 3. Claude (chấm bài viết)

Chưa có khóa thì web vẫn chạy: viết, lưu bài, ghi giờ học, xem đề. Bài nộp trước khi có khóa vẫn chấm được sau.

1. Vào [Claude Console](https://platform.claude.com), thêm thẻ và nạp số dư nhỏ. Gói Claude hay Gemini đang dùng để chat không dùng thay được.
2. Đặt giới hạn chi mỗi tháng là 10 USD ở Console, làm lớp chặn thứ hai ngoài trần 9 USD của web.
3. Tạo API key, dán vào biến `ANTHROPIC_API_KEY` trên Render (Environment), rồi chọn Save, rebuild, and deploy. Đừng dán khóa vào chat hay vào repo.

Claude Opus 5.6 yêu cầu Anthropic giữ nội dung gửi lên 30 ngày. Khi model này từ chối một bài, lời gọi tự chuyển sang model Claude khác và tính theo giá của model đó.

### 4. Kiểm lại

- Đăng nhập được bằng email của mình; email khác bị từ chối.
- Ghi thử một buổi học, tải lại trang, buổi đó vẫn còn.
- Nộp một bài Task 2, đợi điểm, mở trang Cài đặt xem chi phí đã ghi.

## Chạy trên máy

Cần Node 22 trở lên và Docker.

```bash
npm install
npx supabase start
cp .env.example .env.local   # điền API URL và publishable key mà lệnh trên in ra
npm run dev
```

Kiểm tra trước khi lưu: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.

## Quy tắc khi sửa code

- Mọi lời gọi AI trả phí đi qua `withBudget()` trong `lib/budget.ts`. Hàm này giữ chỗ chi phí trước khi gọi và từ chối khi tới trần 9 USD/tháng.
- Sửa prompt chấm hoặc rubric thì tăng `RUBRIC_VERSION` trong `lib/writing/prompt.ts`, rồi kiểm lại bằng agent `feedback-auditor`.
- Đề viết nằm ở `content/writing-prompts.json`. Không đổi id của đề đã dùng.
- Khuôn của mọi nội dung nằm ở `content/FORMAT.md`. Mã câu, mã đề và mã chủ điểm đã dùng thì không đổi.
- Đề Nghe, Đọc và DELF: thêm `content/<reading|listening|delf>/<id>.json` và `<id>.answers.json`, khai báo trong `lib/quiz/tests.ts` và `lib/quiz/keys.ts`, rồi cho agent `exam-content-checker` giải mù. Chỉ import đáp án qua `keys.ts` để không lọt xuống trình duyệt.
- Database chỉ lưu câu trả lời; điểm Nghe, Đọc tính lại từ đáp án mỗi lần mở. Sửa đáp án thì điểm bài cũ tự đúng theo, nhưng không được đổi số câu hay xóa đề đã dùng.
- Đề có âm thanh thêm `<id>.script.json`, rồi chạy `make.py` và `check.py` theo [scripts/audio/README.md](scripts/audio/README.md).
- Sửa thẻ từ, ví dụ ngữ pháp, câu giám khảo hoặc chữ có nút nghe thì chạy lại `scripts/audio/say.py`. `npm test` báo câu nào chưa có file đọc.
- Ngữ pháp: `content/grammar/<mã>.json`, danh sách ở `lib/grammar/topics.ts`. Câu làm sai lưu vào Sổ lỗi theo thứ tự câu, nên chỉ thêm câu ở cuối, không chèn giữa.
- Bản ghi phần Nói chỉ nằm trong trình duyệt, không lên server và không có trong file xuất dữ liệu.
- Bài học: `content/lessons/*.md`, thứ tự ở `lib/lesson-list.ts`. Viết `{fr:bonjour}` hoặc `{en:asks}` để có nút nghe.
- Từ vựng: `content/vocab/en.json`, `fr.json` (A1) và `fr-a2.json`. Phần `[trong ngoặc]` của câu ví dụ là chỗ phải gõ lại; `also` là cách nói khác cũng được chấm đúng. Tiến độ lưu theo `id`: không đổi hay dùng lại id của thẻ đã học. Thêm thẻ thì sửa số lượng trong `tests/vocab.test.ts`.
- Thư viện: `content/resources.json`. Nguồn có `check: "indirect"` chưa hiện trên web; mở thử đúng trang rồi mới đổi thành `seen`.
- Bảng mới: bật RLS, cấp quyền tối thiểu, thêm vào `EXPORT_TABLES` trong `lib/export.ts`. `npm test` báo lỗi nếu quên.
- Mọi trang và server action gọi `requireSession()` trước tiên.
