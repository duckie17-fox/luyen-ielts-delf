# Progress Log

## 22/12/2026
- Viết xong bản Writing cho trang claude.ai (index.html, app.js, prompts.js). Chỉ kiểm cú pháp, chưa chạy trong trình duyệt, chưa xuất bản. Sẽ chuyển sang web mới ở Phase 2.
- Đọc 4 tài liệu của người dùng, hỏi 2 lượt (8 câu), kiểm giá dịch vụ. Tính lại theo Gemini API sau khi biết người dùng có gói Plus.
- Viết task_plan.md và findings.md. Chờ duyệt.
- Theo yêu cầu bổ sung: tạo content/resources.json (46 nguồn), content/tutor.md, content/correction-spec.md; cập nhật plan và ngân sách. Chưa mở trực tiếp được link nào từ máy này.
- Thêm CLAUDE.md, .gitignore, 2 agent dự án; gợi ý cài plugin Vercel và Supabase; mở form tạo repo.

## 22/12/2026: Phase 1 trong repo duckie17-fox/luyen-ielts-delf, nhánh claude/nen-tang
- Đăng nhập một email, RLS, cài đặt, ghi giờ học, khóa ngân sách, xuất dữ liệu, tác vụ hằng ngày.
- Kiểm: vitest đạt hết; chạy thật với Supabase cục bộ bằng trình duyệt (từ chối email khác, dữ liệu còn sau tải lại, 40 lời gọi cùng lúc chỉ 18 qua trần 9 USD, xuất dữ liệu, 360px).
- Chưa kiểm: Supabase và Vercel thật, lịch hằng ngày trên Vercel. supabase.com bị mạng máy này chặn nên không đọc được changelog; dựa vào tài liệu trong gói npm và bản cục bộ.

## 22/12/2026: Phase 2, phần không cần khóa API
- 17 đề tự soạn và dán đề khác; đồng hồ, đếm từ, tự lưu nháp; chấm bằng Claude; thẻ lỗi, từng câu, từ vựng, ngữ pháp; viết lại và so sánh; sổ lỗi ôn cách quãng; điểm giáo viên để đo độ lệch.
- Kiểm: 25 test; luồng trình duyệt trên Supabase cục bộ và máy chủ giả đóng vai Claude: quá tải, khóa sai, từ chối, trả lời hỏng, hai tab cùng chấm, tới trần, không có khóa, 360px, nền tối.
- Chưa kiểm: chất lượng chấm và sửa của Claude thật, thời gian và chi phí thật mỗi bài. Đừng tin điểm trước khi hiệu chuẩn.
- Bài nháp chỉ nằm trong trình duyệt đang viết; bài đã nộp nằm ở database.

## 23/12/2026: Reading, Bài học, Thư viện (không cần khóa API)
- Trình làm bài Reading: bài và câu hỏi cuộn riêng, đồng hồ, tự lưu nháp, làm cả đề hoặc từng bài; sau khi nộp có điểm, band ước lượng, dẫn chứng tô trong bài, tỉ lệ đúng theo dạng câu.
- Đề Reading 1 tự soạn, 40 câu. Người kiểm giải mù khớp 40/40, đã sửa các chỗ được góp ý.
- 14 bài học ngắn, đã kiểm nội dung tiếng Pháp và dữ kiện thi, sửa 15 chỗ. Nút nghe dùng giọng có sẵn của trình duyệt.
- Thư viện 41 nguồn. 5 nguồn chưa thấy đúng trang gốc (en-31, fr-43 đến fr-46) bị ẩn.
- Kiểm: 38 test; luồng trình duyệt trên Supabase cục bộ, chạy lại cả phần đăng nhập và Viết.
- Chưa kiểm: giọng đọc thật (máy này không có giọng, test dùng giọng giả), từng link trong Thư viện, độ khó của đề so với đề thật.

## 23/12/2026 (tiếp): Thẻ từ vựng và đề đọc 2, làm song song bằng nhiều agent
- Thẻ từ vựng: 200 cụm IELTS (10 chủ đề), 150 từ Pháp A1 (10 chủ đề). Gõ lại cụm trong câu, 8 thẻ mới tiếng Anh và 5 thẻ mới tiếng Pháp mỗi ngày, ôn sau 1/3/7/21/60 ngày. Chấp nhận cách nói khác cũng đúng (`also`).
- Đề Reading 2: 40 câu, bài 3 khó hơn đề 1. Người kiểm giải mù khớp 40/40; đã sửa một dữ kiện sai (phốt pho ở Bodélé) và hai câu điền có đáp án thứ hai.
- Người kiểm khác người soạn cho cả ba bộ nội dung. Tiếng Pháp và cụm tiếng Anh chưa có người bản ngữ hay từ điển kiểm chéo; dữ kiện đề 2 kiểm qua kết quả tìm kiếm, không mở được trang gốc.

## 23/12/2026 (tiếp): Plan bổ sung cho phần không phụ thuộc người dùng
- Thử giọng đọc Kokoro trên máy này: chạy được, có giọng Anh Anh và giọng Pháp, nên phần Nghe không còn chờ khóa Gemini. Chưa có người nghe thử chất lượng.
- Đối chiếu plan cũ thấy ba việc bị sót: nhập điểm thi thử bên ngoài, nút "Câu này sai", nhắc tải dữ liệu hằng tuần. Đã đưa vào Đợt 3.
- Chưa code gì cho các đợt mới.
- Người dùng yêu cầu có ngữ pháp: thêm Đợt 2 (16 chủ điểm Anh, 12 chủ điểm Pháp A1), các đợt sau lùi một số.
- Người dùng chốt đích tiếng Pháp là DELF B2: thêm khung theo cấp và A2 vào Đợt 5, thêm Đợt 8 (B1) và Đợt 9 (B2), tính lại mốc thi.
