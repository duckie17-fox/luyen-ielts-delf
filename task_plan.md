# Task Plan: Website tự học IELTS và DELF

## Goal
Một website riêng, đăng nhập một người dùng, luyện đủ 4 kỹ năng IELTS Academic (đích 7.5, không kỹ năng nào dưới 7.0, thi lần 1 vào 3–4/2027) và nền tiếng Pháp A1, có tài liệu đủ dùng 13 tuần, lưu tiến độ online, chi dưới 10 USD/tháng.

## Next Step
Khi người dùng rảnh: làm mục "Đưa web lên mạng" trong README (Supabase, Vercel, khóa Claude), rồi chấm thử một bài thật và hiệu chuẩn. Trong lúc chờ, việc không cần khóa: bài ngắn A1, thêm bài giảng IELTS, hai đề nghe (nội dung và lời thoại; giọng đọc cần Gemini).

## Current Phase
Phase 1 và 2: code xong phần không cần khóa API, chờ triển khai và khóa Claude

## Người học và ràng buộc
- Tiếng Anh tự đánh giá khoảng 7.0+, chưa có điểm thi thật. Tiếng Pháp từ số 0.
- 8–10 giờ/tuần: khoảng 7,5 giờ IELTS, 1–1,5 giờ Pháp (10–15 phút/ngày). Laptop, Chrome hoặc Edge.
- Đang đi làm toàn thời gian, đã có kế hoạch kỹ năng riêng 3,5 giờ/tuần tới 21/3/2027. Tuần Tết (mùng 1 là 6/2/2027) chỉ xếp ôn thẻ.

## Phạm vi
### Có trong bản này
| Màn hình | Chức năng chính |
|---|---|
| Hôm nay | 2–3 việc theo giờ còn lại trong tuần, thẻ đến hạn, đếm ngược tới ngày thi và hạn đăng ký, ghi nhanh giờ học ngoài web |
| IELTS Listening | Giọng đọc AI giọng Anh/Úc/Mỹ, nghe 1 lần ở chế độ thi, nghe lại và tua ở chế độ luyện, chấm tự động, mở lời thoại sau khi nộp, chỉ câu chứa đáp án |
| IELTS Reading | Bài đọc và câu hỏi cạnh nhau, tô sáng, đồng hồ, chấm tự động, giải thích từng câu |
| IELTS Writing | Task 1 Academic và Task 2, đồng hồ, đếm từ, chấm 4 tiêu chí, lỗi đánh dấu ngay trong bài, viết lại và so sánh |
| IELTS Speaking | Ghi âm Part 1–3, chuyển thành chữ, Claude chấm nội dung và ngôn ngữ, Gemini nghe file ghi âm để nhận xét phát âm, nghe lại mình |
| Tiếng Pháp | Phát âm (âm mũi, u/ou, r, âm câm, nối âm), từ vựng, ngữ pháp và bài ngắn A1; Phase 6 thêm đủ 4 kỹ năng A1–A2 |
| Sổ lỗi | Gom lỗi từ mọi kỹ năng, hai tiếng, ôn cách quãng 1/3/7/21/60 ngày |
| Gia sư | Mẹo và bài luyện cho từng kỹ năng, nút "Hỏi gia sư" ngay trong bài đang làm; mẹo ở `content/lessons/`, vai trò gia sư ở `content/tutor.md` |
| Sửa bài chi tiết | Mỗi lỗi có: vì sao sai, cách dùng, hai ví dụ, từ dễ nhầm, bài tập nhỏ; thẻ từ vựng và ngữ pháp riêng; mẫu ở `content/correction-spec.md` |
| Bài giảng và từ vựng | Chiến thuật từng dạng câu hỏi, ngữ pháp hay sai, cụm từ theo chủ đề có ôn cách quãng |
| Thư viện | Link chọn lọc, lọc theo tiếng/kỹ năng/trình độ, trạng thái chưa học/đang học/xong, ghi chú |
| Tiến bộ | Điểm từng kỹ năng theo thời gian, dạng câu hay sai, giờ học, điểm thi thử bên ngoài |
| Cài đặt | Ngày thi, giờ/tuần, chi phí tháng này, xuất toàn bộ dữ liệu |

### Không làm trong bản này
Bán hàng và thanh toán; nhiều người dùng; app điện thoại; nạp PDF/audio riêng; IELTS General; DELF B1–B2; chép đề Cambridge hoặc đề FEI.

## Tài liệu tự soạn, tính đủ cho 13 tuần
| Loại | Bản đầu | Trước kỳ thi | Cơ sở |
|---|---|---|---|
| Listening | 8 phần (2 đề) | 24 phần (6 đề, 240 câu) | khoảng 2 phần/tuần |
| Reading | 6 bài (2 đề) | 18 bài (6 đề, 240 câu) | khoảng 1–2 bài/tuần |
| Writing | 17 đề (đã có: 5 Task 1, 12 Task 2) | 40 đề (20 + 20) | 3 bài/tuần |
| Speaking | 10 bộ Part 1–3 | 30 bộ | 2 lượt đầy đủ + 5 bài ngắn/tuần |
| Bài giảng IELTS | 12 | 30 | 2–3 bài/tuần |
| Cụm từ IELTS | 200 | 600 (15 chủ đề) | khoảng 45 cụm/tuần |
| Pháp: phát âm / từ / bài ngắn | 6 / 150 / 6 | 12 / 500 / 24 | 10–15 phút/ngày |
| Link thư viện | 46 nguồn đã gom (`content/resources.json`) | khoảng 60 | 41 nguồn thấy trang gốc khi tìm kiếm; 5 nguồn phải mở thử trước khi hiện |
| Tạo thêm bằng AI | nút "Tạo bài mới" từ Phase 5 | khoảng 8 bài/tháng | giữ trong ngân sách |

**Kiểm chất lượng bài tự soạn:** (1) script kiểm đáp án có thật trong bài, đúng giới hạn số từ, không trùng lựa chọn; (2) một lượt AI giải mà không thấy đáp án, câu nào lệch thì sửa hoặc bỏ; (3) nút "Câu này sai" để loại câu lỗi khỏi điểm. Bài tự soạn không thay đề thật: 2 tuần một lần làm đề chính thức bên ngoài và nhập điểm.

## Kiến trúc
- **Web:** Next.js + TypeScript trên Vercel Hobby. Khóa API chỉ nằm ở server.
- **Dữ liệu và đăng nhập:** Supabase Free (Postgres, Auth, Storage). Chỉ một email được vào; bật Row Level Security trên mọi bảng.
- **Chấm bài:** Claude API (Opus 5.6), kết quả theo JSON schema, rubric có số phiên bản.
- **Âm thanh và tạo bài mới:** Gemini API: giọng đọc (tạo một lần rồi lưu file), nghe ghi âm và chuyển chữ, sinh bài nghe/đọc. Dùng tầng miễn phí trước. Gói Gemini Plus không kèm credit API, nên web không dùng gói đó; anh vẫn có thể luyện hội thoại trong app Gemini và ghi giờ vào web.
- **Azure Speech:** để dự phòng, chỉ thêm nếu Gemini nhận xét phát âm không đủ tốt.
- **Đổi nhà cung cấp được:** mỗi việc (chấm, đọc, nghe, tạo bài) gọi qua một lớp riêng, đổi model không phải sửa màn hình.
- **Bảng** tạo dần theo giai đoạn cần tới (Phase 1 có settings, study_log, usage_costs). Dự kiến đủ: items, attempts, answers, errors, cards, card_reviews, lessons_progress, resources, study_log, external_scores, usage_costs, settings.
- **Nội dung gốc nằm trong repo** (file JSON), nạp vào database bằng script; dữ liệu học của người dùng chỉ ở database.

## Ngân sách ước tính mỗi tháng
| Khoản | Lượng | USD |
|---|---|---|
| Chấm và sửa Writing chi tiết (Opus 5.6, ~5k token vào, ~7k ra, ~0,16/bài) | 13 bài | 2,1 |
| Speaking đầy đủ 14 phút (~0,16 Claude + ~0,04 Gemini) | 9 lượt | 1,8 |
| Bài nói ngắn 2 phút (~0,065) | 21 bài | 1,4 |
| Hỏi gia sư (Sonnet 5.6, khoảng 6 lượt hỏi, ~0,04 mỗi cuộc) | 30 cuộc | 1,2 |
| Tạo bài mới và giọng đọc (Gemini) | 8 bài | 0 ở tầng miễn phí; tới khoảng 2,5 nếu phải trả tiền |
| Hosting, database | trong gói miễn phí | 0 |
| **Tổng** | | **khoảng 6,5–9** |

Sửa chi tiết và gia sư làm chi phí tăng từ mức 3,5–6 ước tính trước đó. Nếu tháng nào gần chạm trần, web gợi ý giảm bài nói ngắn trước.

Chặn chi: cảnh báo ở 7 USD, khóa tính năng AI ở 9 USD (vẫn làm bài nghe/đọc, thẻ, bài giảng bình thường), thêm hạn mức ở trang quản lý API.

**Riêng tư:** theo nguồn bên thứ ba, nội dung gửi qua tầng miễn phí của Gemini được Google dùng để cải thiện sản phẩm. Mặc định: tầng miễn phí chỉ dùng tạo bài và giọng đọc; file ghi âm giọng của anh đi qua tầng trả tiền (dưới 1 USD/tháng).

## Phases

### Phase 0: Yêu cầu và kế hoạch
- [x] Đọc tài liệu của người dùng, hai lượt câu hỏi
- [x] Kiểm giá và giới hạn dịch vụ
- [x] Tính lại chi phí với Gemini
- [x] Người dùng cho bắt đầu xây (yêu cầu tạo repo và cài công cụ, 22/12/2026)
- **Status:** complete

### Phase 1: Nền tảng
- [ ] Người dùng: tạo tài khoản GitHub, Vercel, Supabase, Claude Console (cần thẻ), khóa Gemini API ở Google AI Studio (chỉ cần thẻ khi tới Phase 4)
- [x] Khung Next.js, đăng nhập một email, database + RLS, khung giao diện sáng/tối
- [x] Bộ đếm chi phí và khóa ngân sách; tác vụ chạy mỗi ngày để Supabase không bị tạm dừng; xuất dữ liệu
- [ ] Triển khai lên link thật (chờ tài khoản Supabase và Vercel; hướng dẫn trong README)
- **Xong khi:** đăng nhập được trên link thật, email khác bị từ chối, dữ liệu còn sau khi tải lại, vượt trần thì AI bị khóa
- **Status:** in_progress

### Phase 2: Writing và sổ lỗi
- [x] Chuyển phần Writing đã viết (app.js, prompts.js) sang web mới, bỏ đề General
- [x] Sửa chi tiết theo `content/correction-spec.md`; mẹo từng Task ngay trong trang viết
- [ ] Gia sư Writing (hỏi đáp, cần khóa API)
- [x] Chấm, viết lại, so sánh, sổ lỗi, ôn cách quãng, lịch sử (thử bằng máy chủ giả; chưa gọi Claude thật)
- [ ] Hiệu chuẩn: chấm bài mẫu chính thức của IELTS có điểm và nhận xét giám khảo, thêm bài khác cho đủ 10; sai lệch trung bình không quá 0,5 band, nếu quá thì sửa prompt trước khi tin điểm
- **Xong khi:** một bài thật đi hết vòng viết, chấm, sửa, viết lại; điểm luôn ghi là ước lượng
- **Status:** in_progress

### Phase 3: Listening, Reading và test đầu vào
- [x] Trình làm bài chung cho các dạng: điền từ, trắc nghiệm, chọn hai, nối, chọn tiêu đề, T/F/NG, Y/N/NG
- [ ] Dạng sơ đồ, bảng, bản đồ (cần cho Listening)
- [x] Đề đọc 1 đủ 40 câu, quy đổi band, giải thích và dẫn chứng từng câu
- [x] Đề đọc 2 đủ 40 câu
- [ ] Hai đề nghe
- [ ] Test đầu vào 4 kỹ năng (Speaking bổ sung khi xong Phase 4)
- **Xong khi:** làm trọn một đề ở chế độ thi, chấm đúng 100% trên bộ đáp án mẫu
- **Status:** in_progress

### Phase 4: Speaking và phát âm
- [ ] Thử nhanh trước: 10 đoạn ghi âm cố ý sai (5 Anh, 5 Pháp), Gemini phải chỉ đúng ít nhất 8; đo giá thật. Không đạt thì thử Azure
- [ ] Ghi âm, chuyển chữ, chấm, nghe lại; bài ngắn và lượt đầy đủ 11–14 phút
- [ ] Bài phát âm tiếng Pháp dùng chung phần này
- **Xong khi:** một lượt Part 1–3 thật có nhận xét, chi phí đo được khớp bảng ngân sách
- **Phương án lùi:** cả Gemini và Azure không đạt thì dùng nhận giọng của Chrome, chỉ chấm nội dung, ghi rõ là không chấm phát âm
- **Status:** pending

### Phase 5: Tài liệu, Hôm nay, Tiến bộ
- [x] 14 bài ngắn: 8 IELTS, 6 tiếng Pháp A1 có nút nghe
- [x] Thư viện 41 nguồn, lọc, đánh dấu đã học, ghi chú
- [ ] Mở thử từng link trong Thư viện
- [ ] Gia sư hỏi đáp (cần khóa Claude)
- [x] Thẻ từ vựng: 200 cụm IELTS, 150 từ Pháp A1, gõ lại trong câu, ôn cách quãng
- [ ] Thêm bài giảng (12) và bài ngắn A1 cho đủ số lượng
- [ ] Màn Hôm nay, Tiến bộ, nút "Tạo bài mới"
- **Xong khi:** đủ số lượng cột "Bản đầu"; mỗi việc trong Hôm nay mở đúng bài
- **Status:** in_progress

### Phase 6: Đủ kho trước kỳ thi
- [ ] Tăng kho theo cột "Trước kỳ thi", mỗi 2 tuần một đợt, ưu tiên dạng câu đang yếu
- [ ] Pháp A1–A2 đủ 4 kỹ năng theo dạng bài DELF
- [ ] Hiệu chỉnh từ dữ liệu dùng thật
- **Xong khi:** đủ số lượng, 6 đề đầy đủ trước tháng 3/2027
- **Status:** pending

### Phase 7: Sau kỳ IELTS
- [ ] Đối chiếu điểm thật với điểm web, quyết định có thi lần 2 (5–6/2027)
- [ ] Chuyển trọng tâm sang Pháp A2 (thi 18/9/2027), rồi B1–B2
- **Status:** pending

## Lịch học gắn với web
| Tuần | Trọng tâm |
|---|---|
| 28/12–3/1 | Test đầu vào bằng "Bài test ước band IELTS" đã có sẵn (không cần chờ web), chọn kỹ năng yếu nhất. Nếu có kỹ năng dưới 6.5 thì đổi thứ tự Phase 2–4 theo kỹ năng đó |
| 4/1–31/1 | Từng dạng câu hỏi; 3 bài Writing/tuần |
| 1/2–14/2 | Quanh Tết: chỉ ôn thẻ và nghe |
| 15/2–14/3 | Làm theo giờ thi; đề đầy đủ 2 tuần/lần |
| 15/3 tới ngày thi | Đề đầy đủ hằng tuần, sửa lỗi lặp |

Đăng ký thi khi 2 đề bên ngoài gần nhất đạt từ 7.5 và không kỹ năng nào dưới 7.0. Nếu tới giữa 3/2027 chưa đạt, lùi lần 1 sang 5/2027. Bỏ DELF A1 ngày 15/5/2027 (vốn là tùy chọn), giữ A2 ngày 18/9/2027.

## Rủi ro
| Rủi ro | Cách xử lý |
|---|---|
| Làm web ăn vào giờ học | Dùng thật ngay từ Phase 2; không thêm tính năng ngoài plan trước kỳ thi |
| AI chấm lệch | Hiệu chuẩn ở Phase 2; mỗi tháng một bài cho giáo viên chấm, web lưu độ lệch |
| Bài tự soạn khác đề thật | Đề chính thức bên ngoài 2 tuần/lần |
| Vượt ngân sách | Khóa ở 9 USD |
| Tầng miễn phí Gemini bị siết hoặc đổi giá | Âm thanh tạo một lần rồi lưu; lớp riêng cho phép đổi nhà cung cấp; phương án trả tiền vẫn dưới 10 USD |
| Mất dữ liệu ở gói miễn phí | Tự xuất hằng tuần, nút xuất tay |
| Đây là bản cá nhân | Muốn bán thì phải rời Vercel Hobby, làm lại phần nhiều người dùng |

## Cần chốt
Duyệt plan này để bắt đầu Phase 1. Duyệt nghĩa là đồng ý luôn hai điểm:
1. Tạo các tài khoản ở Phase 1; Claude Console cần thẻ.
2. Bỏ DELF A1 tháng 5/2027 để dồn cho IELTS.

## Decisions Made
| Decision | Rationale |
|----------|-----------|
| Website riêng, không phải trang claude.ai | Người dùng chọn |
| IELTS trước, Pháp nhẹ | Người dùng chọn; hạn học bổng từ 8/2027 cần điểm IELTS |
| Writing làm trước Listening/Reading | Đã có sẵn đề và phần chấm; kỹ năng khó tự học nhất |
| Bỏ IELTS General | Du học cần Academic |
| Claude chấm, Gemini lo âm thanh và tạo bài | Có tầng miễn phí, nghe được file ghi âm; giảm chi phí âm thanh |
| Mỗi lỗi giải thích cả cách dùng, ngữ pháp, từ vựng | Người dùng yêu cầu 22/12/2026 |
| Lịch hằng ngày dùng Cron của Vercel, không dùng Vercel Schedules | Schedules còn beta, đội chưa được bật thì deploy lỗi |
| Đăng nhập bằng mật khẩu, tài khoản tạo tay | Một người dùng, không phụ thuộc email gửi link |
| Gia sư dùng Sonnet 5.6, chấm bài dùng Opus 5.6 | Giữ tổng dưới 10 USD |

## Errors Encountered
| Error | Resolution |
|-------|------------|
| `supabase migration new` treo vì chờ dữ liệu từ stdin | Thêm `</dev/null` khi chạy trong script |
| Thẻ meter chỉ đầy nửa chiều cao, sửa CSS lần đầu không ăn | Thay bằng component `Bar` |
| Không mở được 40 link tài liệu từ máy này (mạng chặn) | Kiểm bằng công cụ web khác ở Phase 5; link chưa kiểm thì không đưa vào |
