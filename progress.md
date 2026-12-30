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

## 23/12/2026 (tiếp): Đợt 1 tới 6, soạn và kiểm bằng nhiều agent
- **Nghe:** hai đề đủ 40 câu và phần Nghe của test đầu vào. Chế độ thi phát một lần, chế độ luyện có tua và đổi tốc độ. Nộp xong mở lời thoại, bấm câu nào nghe lại đoạn đó.
- **Ngữ pháp:** 40 chủ điểm (16 Anh, 12 Pháp A1, 12 Pháp A2), mỗi chủ điểm 12 câu; ba bài xếp mức. Câu sai vào Sổ lỗi, làm sai lại thì về đầu lịch ôn.
- **Hôm nay và Tiến bộ:** 2–3 việc mỗi ngày, biểu đồ band và giờ học, nhập điểm bên ngoài, test đầu vào, nhắc hạn đăng ký và nhắc tải dữ liệu, nút "Câu này sai".
- **Nói:** 10 bộ đề, giám khảo hỏi bằng giọng đọc, ghi âm chỉ lưu trong trình duyệt, tự chấm bốn tiêu chí.
- **Tiếng Pháp:** trang theo cấp A1 tới B2; A1 và A2 có bài học, ngữ pháp, thẻ từ (150 và 350), bài ngắn, một đề đủ bốn phần. Đỗ khi từ 50/100 và không phần nào dưới 5.
- **Bài giảng IELTS:** đủ 12 bài.
- **Kiểm nội dung:** agent khác người soạn giải mù khớp hết: nghe và đọc IELTS 120/120, ngữ pháp 560/560, DELF 180/180, thẻ A2 350/350. Hai câu ở a2-doc (8 và 15) do người kiểm viết lại; đã đối chiếu lại với bài đọc, mỗi câu chỉ có một đáp án.
- **Lỗi đã gặp:** đoạn phát lại bị nhân đôi làm file A1 dài 40 phút, sửa trong `make.py`; script đọc câu ngắn nạp mô hình lại mỗi 25 câu, sửa trong `say.py`.
- **Máy nghe lại:** mọi đáp án trong 7 bộ bài nghe đều nhận ra được. Đủ 2.327 câu đọc sẵn; nghe thử ngẫu nhiên 25 câu tiếng Anh và 95 câu tiếng Pháp, khớp trung bình 94% và 96%, phần lệch chủ yếu do cách viết số. Test 150/150.
- **Lỗi giọng đọc:** bộ phiên âm đọc “dos”, “week-end”, “football”, “parking” theo tiếng Anh kèm ký hiệu lạ; sửa trong `voices.py`, tạo lại các câu dính lỗi. Vai nữ tiếng Pháp đổi từ `fr_jessica` sang `ff_siwis` vì rõ hơn.
- **Chưa kiểm:** chưa có người nghe thử giọng, chưa có người bản ngữ đọc nội dung, link Thư viện chưa mở được từ máy này, Claude thật chưa chấm bài nào.

## 25/12/2026: đưa web lên mạng

- Database trên Supabase đủ 10 bảng, web chạy trên Render gói Free, người dùng đăng nhập được.
- Tạm thời chưa dùng khóa Claude: Viết và Nói chưa có AI chấm, bài vẫn lưu để chấm sau.
- **Chưa kiểm trên web thật:** lưu tiến độ, giọng đọc, link Thư viện.

## 25/12/2026 (tiếp): làm lại giao diện
- Agent `ux-reviewer` review hai lượt: lượt 1 "Chặn" với 15 lỗi, lượt 2 "Đạt". Chi tiết và cách xử lý ở `docs/review-giao-dien.md`.
- Thanh bên mới có icon, số thẻ và lỗi tới hạn, giờ học trong tuần, thu gọn được; chế độ thi toàn màn hình; trang Hôm nay dẫn việc.
- Tiếng Pháp có bốn trang kỹ năng riêng trên nav, dùng lại nội dung A1 và A2 đã có.
- Thêm gói `lucide-react` cho icon.
- Người dùng yêu cầu màu dễ nhìn hơn, không xanh lá: đổi sang nền sáng, nhấn xanh mực, đích màu cam; màu thứ ba của biểu đồ đề Viết đổi từ xanh ngọc sang hồng tím, đã kiểm cho người mù màu.

## 25/12/2026: cải tiến sau khi lên mạng (C1 tới C4)
- Viết: `lib/writing/chat.ts` gói đề, bài, luật chấm thành một tin nhắn; đọc JSON trong câu trả lời dán về, qua cùng `checkFeedback` như khi chấm bằng API. Cột `model` ghi `chat`. Không gọi API, không thêm cột.
- Nói và DELF: `lib/writing/correction.ts` (lời nhờ sửa), `lib/wav.ts` (ghép bản ghi thành WAV, chia dưới 10 phút). `/so-loi/them` nhận lỗi dán về hoặc gõ tay. "Thôi ôn lỗi này" đặt ngày ôn 2999-01-01.
- Nghe chép: `lib/dictation.ts`, `/nghe/chep`, `/delf/nghe/chep`. Chỉ mở phần đã làm; lượt xong lưu trong `marks` dạng `chep:<đề>:<phần>:<lượt>`.
- Thư viện: `startWith()` chọn nguồn nên dùng trước. Âm thanh có Cache-Control.
- Chưa kiểm: câu trả lời thật của Gemini và Claude (mới thử bằng câu trả lời giả lập).

## 26/12/2026: hiện rõ band
- Người dùng nhìn đề không biết đang làm cho band nào. Trang Nghe, Đọc, màn hình làm bài và trang kết quả giờ ghi số câu cần đúng để đạt 7,5; trang kỹ năng có bảng quy đổi và nhắc làm test đầu vào khi chưa có band.
- Mức dễ, vừa, khó chỉ so giữa các phần trong cùng đề, chưa so với đề thật.
- Đã kiểm: 161 test, luồng Đọc, Nghe, DELF, Hôm nay, không tràn ở 360 và 1366px.

## 27/12/2026: Đợt 7, lượt 1
- Người dùng thấy đề nghe và đọc còn ít, nên lượt này tăng lên 2 đề mỗi loại: l3, l4, r3, r4; thêm đề viết a6–a8, t13–t17 và bảy chủ đề từ (126 cụm).
- Bài 1 của r3 ban đầu trùng chủ đề bút chì với test đầu vào nên đã thay bằng bài về khóa kéo. Trước khi giao chủ đề mới, đối chiếu cả l0 và r0.
- Mỗi đề do một agent soạn, một agent khác giải mù: cả bốn đề khớp 40/40. Người kiểm tìm ra câu đoán được không cần nghe (l3 câu 34; l4 câu 10, 31, 32, 40), dữ kiện sai (Erlang 1909, John Gorrie, thí nghiệm của Poot), một câu có hai đáp án (r3 câu 35); đã sửa hết. Dữ kiện chỉ đối chiếu qua kết quả tìm kiếm.
- Chấm mềm hơn cho mọi đề: số điện thoại cách kiểu nào cũng được; 9.15am, 9:15 a.m., 09:15 am là một.
- Máy nghe lại băng l3, l4 nhận ra mọi đáp án.

## 29/12/2026: từ Pháp theo chủ đề qua tiếng Anh, thêm tiếng Trung viết chữ
- Pháp: 250 thẻ mới (đời thường 150, B1 100), tổng 750 thẻ/38 chủ đề; toàn bộ nghĩa, ghi chú, 24 chủ điểm ngữ pháp, 8 bài học, giải thích DELF chuyển sang tiếng Anh. Lời nhờ sửa bài Pháp cũng yêu cầu giải thích bằng tiếng Anh.
- Trung: `/trung`, 180 từ/15 chủ đề, 4 bài học, ô viết từng nét (hanzi-writer). Sai 3 lần một nét thì gợi ý và tính chưa nhớ. Giờ học lưu mục từ vựng, ghi chú "Viết chữ Hán". Không cần SQL mới.
- Kiểm: agent khác soát thẻ Pháp mới và toàn bộ tiếng Trung; máy nghe lại 200 câu Trung, 192 khớp; 178 test và các luồng trình duyệt đạt.
- Chưa kiểm: trackpad thật trên máy Mac, người bản ngữ nghe/đọc, âm Hán Việt chưa đối chiếu từ điển.

## 29/12/2026: chọn tiếng ở thanh bên, đổi tên web thành "Học Tiếng"
- Thanh bên: mục chung, nút chọn Anh/Pháp/Trung, menu riêng của tiếng đang chọn (`lib/nav.ts`); nhớ bằng cookie `tieng`. Bỏ nút chọn tiếng trong trang Từ vựng, Ngữ pháp, Thư viện. Thêm trang `/trung/bai-hoc`.
- 180 test và các luồng trình duyệt đạt.

## 29/12/2026: viết chữ Hán chỉ bằng vuốt trackpad
- Mỗi cú vuốt là một nét (`lib/swipe.ts`, `hanzi-pad.tsx`): khóa con trỏ, bút tự tới đầu nét kế tiếp, ngừng tay là hết nét, tự chỉnh độ to nhỏ theo tay. Không nhấn, không giữ phím. Vẫn tắt được để kéo bằng chuột.
- Kiểm bằng Chrome có cửa sổ và con trỏ hệ điều hành trên Linux (Xvfb, xdotool). Chưa thử trackpad thật trên máy Mac.

## 30/12/2026: bút lông cho phần viết chữ Hán
- `lib/brush.ts`: độ đậm theo nhịp tay (chậm đậm, nhanh thanh, nét sổ đậm hơn nét ngang), hất tay thì đuôi nhọn, giữ nét tay của người viết, chấm cam là đầu bút, tiếng bút tạo bằng Web Audio và tắt được.
- Trackpad không báo lực ấn khi chỉ vuốt, nên không dùng lực. Chưa thử trên trackpad thật, chưa nghe thử tiếng bút.
