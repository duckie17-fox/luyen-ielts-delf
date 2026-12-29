# Task Plan: Website tự học IELTS và DELF

## Goal
Một website riêng, đăng nhập một người dùng, luyện đủ 4 kỹ năng IELTS Academic (đích 7.5, không kỹ năng nào dưới 7.0, thi lần 1 vào 3–4/2027) và tiếng Pháp từ số 0 tới **DELF B2** (dự kiến thi 11/2028 hoặc 3/2029), có tài liệu IELTS đủ dùng 13 tuần, lưu tiến độ online, chi dưới 10 USD/tháng.

## Đổi hướng 29/12/2026 (theo người dùng)
- Không có kế hoạch thi IELTS, nên ba tiếng học song song; các mốc thi bên dưới chỉ còn để tham khảo.
- Tiếng Pháp học qua tiếng Anh: toàn bộ nghĩa, ghi chú, ngữ pháp, bài học, giải thích đáp án. Từ vựng theo chủ đề, từ đời thường tới B1.
- Thêm tiếng Trung: giao tiếp đời thường, chữ giản thể, giải thích tiếng Việt kèm Hán Việt, viết chữ bằng trackpad.
- Chưa làm cho tiếng Trung: bài nghe, đọc, hội thoại; từ vựng sau HSK 3. Tiếng Pháp: từ vựng B2.

## Next Step
Web chạy trên Render từ `main`. Đợt 7 lượt 1 đã xong ở nhánh `claude/nen-tang`, chờ người dùng đồng ý gộp. Lượt 2 làm sau khi có điểm test đầu vào, theo dạng câu còn yếu. Đợt 8 (B1) trước 9/2027.

## Current Phase
Phase 1–3 và 5: phần không cần tài khoản đã xong theo "Plan bổ sung", Đợt 1 tới 6; phần cần khóa chờ người dùng.

## Người học và ràng buộc
- Tiếng Anh tự đánh giá khoảng 7.0+, chưa có điểm thi thật. Tiếng Pháp từ số 0.
- 8–10 giờ/tuần: khoảng 7,5 giờ IELTS, 1–1,5 giờ Pháp (10–15 phút/ngày). Laptop, Chrome hoặc Edge.
- Đang đi làm toàn thời gian, đã có kế hoạch kỹ năng riêng 3,5 giờ/tuần tới 21/3/2027. Tuần Tết (mùng 1 là 6/2/2027) chỉ xếp ôn thẻ.

## Phạm vi
### Có trong bản này
| Màn hình | Chức năng chính |
|---|---|
| Hôm nay | 2–3 việc theo giờ còn lại trong tuần, thẻ đến hạn, đếm ngược tới ngày thi và hạn đăng ký, ghi nhanh giờ học ngoài web |
| IELTS Listening | Giọng đọc AI giọng Anh và Mỹ (chưa có giọng Úc), nghe 1 lần ở chế độ thi, nghe lại và tua ở chế độ luyện, chấm tự động, mở lời thoại sau khi nộp, chỉ câu chứa đáp án |
| IELTS Reading | Bài đọc và câu hỏi cạnh nhau, tô sáng, đồng hồ, chấm tự động, giải thích từng câu |
| IELTS Writing | Task 1 Academic và Task 2, đồng hồ, đếm từ, chấm 4 tiêu chí, lỗi đánh dấu ngay trong bài, viết lại và so sánh |
| IELTS Speaking | Ghi âm Part 1–3, chuyển thành chữ, Claude chấm nội dung và ngôn ngữ, Gemini nghe file ghi âm để nhận xét phát âm, nghe lại mình |
| Ngữ pháp | Hai tiếng: chủ điểm có quy tắc, lỗi người Việt hay mắc, bài tập chấm ngay; kiểm tra xếp mức; câu sai vào Sổ lỗi |
| Tiếng Pháp | Phát âm (âm mũi, u/ou, r, âm câm, nối âm), từ vựng, ngữ pháp, bài ngắn và đề đủ 4 phần theo từng cấp A1, A2, B1, B2; nội dung làm dần theo cấp, xem "Đường tới DELF B2" |
| Sổ lỗi | Gom lỗi từ mọi kỹ năng, hai tiếng, ôn cách quãng 1/3/7/21/60 ngày |
| Gia sư | Mẹo và bài luyện cho từng kỹ năng, nút "Hỏi gia sư" ngay trong bài đang làm; mẹo ở `content/lessons/`, vai trò gia sư ở `content/tutor.md` |
| Sửa bài chi tiết | Mỗi lỗi có: vì sao sai, cách dùng, hai ví dụ, từ dễ nhầm, bài tập nhỏ; thẻ từ vựng và ngữ pháp riêng; mẫu ở `content/correction-spec.md` |
| Bài giảng và từ vựng | Chiến thuật từng dạng câu hỏi, ngữ pháp hay sai, cụm từ theo chủ đề có ôn cách quãng |
| Thư viện | Link chọn lọc, lọc theo tiếng/kỹ năng/trình độ, trạng thái chưa học/đang học/xong, ghi chú |
| Tiến bộ | Điểm từng kỹ năng theo thời gian, dạng câu hay sai, giờ học, điểm thi thử bên ngoài |
| Cài đặt | Ngày thi, giờ/tuần, chi phí tháng này, xuất toàn bộ dữ liệu |

### Không làm trong bản này
Bán hàng và thanh toán; nhiều người dùng; app điện thoại; nạp PDF/audio riêng; IELTS General; DALF C1–C2; chép đề Cambridge hoặc đề FEI.

## Tài liệu tự soạn, tính đủ cho 13 tuần
| Loại | Bản đầu | Trước kỳ thi | Cơ sở |
|---|---|---|---|
| Listening | 8 phần (2 đề) | 24 phần (6 đề, 240 câu) | khoảng 2 phần/tuần |
| Reading | 6 bài (2 đề) | 18 bài (6 đề, 240 câu) | khoảng 1–2 bài/tuần |
| Writing | 17 đề (đã có: 5 Task 1, 12 Task 2) | 40 đề (20 + 20) | 3 bài/tuần |
| Speaking | 10 bộ Part 1–3 | 30 bộ | 2 lượt đầy đủ + 5 bài ngắn/tuần |
| Bài giảng IELTS | 12 | 30 | 2–3 bài/tuần |
| Ngữ pháp Anh / Pháp A1 | 16 / 12 chủ điểm | thêm theo lỗi thật | 1–2 chủ điểm/tuần mỗi tiếng |
| Cụm từ IELTS | 200 | 600 (15 chủ đề) | khoảng 45 cụm/tuần |
| Pháp: phát âm / từ / bài ngắn | 6 / 150 / 6 | 12 / 500 / 24 | 10–15 phút/ngày |
| Link thư viện | 46 nguồn đã gom (`content/resources.json`) | khoảng 60 | 41 nguồn thấy trang gốc khi tìm kiếm; 5 nguồn phải mở thử trước khi hiện |
| Tạo thêm bằng AI | nút "Tạo bài mới" từ Phase 5 | khoảng 8 bài/tháng | giữ trong ngân sách |

**Kiểm chất lượng bài tự soạn:** (1) script kiểm đáp án có thật trong bài, đúng giới hạn số từ, không trùng lựa chọn; (2) một lượt AI giải mà không thấy đáp án, câu nào lệch thì sửa hoặc bỏ; (3) nút "Bỏ câu này" để loại câu lỗi khỏi điểm. Bài tự soạn không thay đề thật: 2 tuần một lần làm đề chính thức bên ngoài và nhập điểm.

## Kiến trúc
- **Web:** Next.js + TypeScript trên Vercel Hobby. Khóa API chỉ nằm ở server.
- **Dữ liệu và đăng nhập:** Supabase Free (Postgres, Auth, Storage). Chỉ một email được vào; bật Row Level Security trên mọi bảng.
- **Chấm bài:** Claude API (Opus 5.6), kết quả theo JSON schema, rubric có số phiên bản.
- **Âm thanh:** giọng đọc bằng Kokoro, tạo một lần rồi lưu file. Gemini API: nghe ghi âm và chuyển chữ, sinh bài mới. Dùng tầng miễn phí trước. Gói Gemini Plus không kèm credit API, nên web không dùng gói đó; anh vẫn có thể luyện hội thoại trong app Gemini và ghi giờ vào web.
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
- [x] Triển khai lên link thật (25/12/2026): Render gói Free và Supabase; người dùng đã đăng nhập được. Không dùng Vercel vì số điện thoại bị chặn và gói Hobby hạn chế repo riêng tư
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
- [ ] Pháp A1–A2 đủ 4 kỹ năng theo dạng bài DELF (Đợt 5); B1 và B2 ở Đợt 8, 9
- [ ] Hiệu chỉnh từ dữ liệu dùng thật
- **Xong khi:** đủ số lượng, 6 đề đầy đủ trước tháng 3/2027
- **Status:** pending

### Phase 7: Sau kỳ IELTS
- [ ] Đối chiếu điểm thật với điểm web, quyết định có thi lần 2 (5–6/2027)
- [ ] Chuyển trọng tâm sang Pháp A2 (thi 18/9/2027), rồi B1 (5/2028) và B2 (11/2028 hoặc 3/2029)
- **Status:** pending

## Plan bổ sung (23/12/2026): việc còn lại không phụ thuộc người dùng

Thứ tự ưu tiên: kỹ năng IELTS còn trống trước, rồi ngữ pháp, rồi màn hình giúp biết học gì, rồi tiếng Pháp, rồi nhân kho. Mỗi đợt tự đứng được: xong đợt nào lưu lên nhánh đợt đó.

**Thay đổi giúp gỡ phụ thuộc:** giọng đọc dùng Kokoro (mã nguồn mở, mô hình Apache 2.0), chạy trên máy dựng web, tạo file mp3 một lần rồi lưu trong repo. Đã thử 23/12/2026: 8 giọng Anh Anh, 1 giọng nữ Pháp, tạo nhanh khoảng 3 lần thời lượng thật. Không có giọng Úc. Gemini chỉ còn cần cho nhận xét phát âm và nút "Tạo bài mới".

### Đợt 1: Nghe
- [x] Script tạo âm thanh từ lời thoại (nhiều vai, mốc thời gian từng câu); cho máy nhận giọng nghe lại để bắt chữ đọc sai, nhất là tên riêng, số, ngày
- [x] Trình làm bài: chế độ thi nghe một lần, không tua; chế độ luyện nghe lại, tua, chỉnh tốc độ
- [x] Dạng câu mới: bảng, biểu mẫu, bản đồ có nhãn, sơ đồ quy trình; chấp nhận cách viết số và ngày khác nhau
- [x] Sau khi nộp: mở lời thoại, bấm vào câu dẫn chứng để nghe lại đúng đoạn, band ước lượng
- [x] Hai đề nghe đủ 80 câu, agent khác giải mù từ lời thoại
- **Xong khi:** làm trọn một đề ở chế độ thi trên trình duyệt, chấm đúng hết với đáp án mẫu, giải mù khớp ít nhất 39/40 sau khi sửa

### Đợt 2: Ngữ pháp (thêm theo yêu cầu 23/12/2026)
Hiện có: một bài ngữ pháp Pháp A1; phần sửa ngữ pháp trong bài viết (cần khóa Claude). Tiếng Anh chưa có bài nào.
- [x] Mục "Ngữ pháp" riêng, hai tiếng, chủ điểm chia theo cấp (tiếng Pháp A1 tới B2). Mỗi chủ điểm: quy tắc ngắn, khi nào dùng, lỗi người Việt hay mắc (câu sai, câu đúng, vì sao), 12 câu bài tập chấm ngay có giải thích
- [x] Bốn kiểu bài tập: chọn đáp án, điền dạng đúng, tìm và sửa lỗi trong câu, viết lại hoặc ghép câu theo mẫu (chấp nhận nhiều đáp án đúng)
- [x] Bài kiểm tra xếp mức mỗi tiếng khoảng 30 câu, chỉ ra chủ điểm cần học trước
- [x] Câu làm sai vào Sổ lỗi, ôn lại sau 1/3/7/21/60 ngày cùng lỗi từ bài viết
- [x] Lỗi ngữ pháp trong bài viết dẫn sang đúng chủ điểm (chạy thật khi có khóa Claude)
- [x] **Tiếng Anh, 16 chủ điểm nhắm band 7–7.5:** mạo từ; danh từ đếm được và số nhiều; hòa hợp chủ ngữ và động từ; hiện tại hoàn thành và quá khứ; bị động; mệnh đề quan hệ; câu dính, câu cụt và dấu phẩy; câu ghép và câu phức; câu điều kiện; V-ing và to V; giới từ; so sánh và số liệu; danh từ hóa; nói giảm chắc chắn (may, tend to); cấu trúc song song; đảo ngữ và câu chẻ
- [x] **Tiếng Pháp A1, 12 chủ điểm:** être và avoir; giống và số của danh từ; le, un, du; động từ -er; phủ định; tính từ; mon, ton, son; đặt câu hỏi; aller và tương lai gần; động từ bất quy tắc hay gặp; à, en, au, chez; kể chuyện đã qua với passé composé
- Ngữ pháp Pháp A2, B1, B2 (mỗi cấp 12 chủ điểm) nằm ở Đợt 5, 8, 9
- **Xong khi:** đủ 28 chủ điểm và 336 câu, agent khác giải mù; câu nào có đáp án thứ hai thì thêm vào hoặc sửa đề

### Đợt 3: Hôm nay, Tiến bộ, test đầu vào
- [x] Hôm nay: 2–3 việc cụ thể theo giờ còn lại trong tuần và kỹ năng yếu, bấm vào mở đúng bài; tuần Tết chỉ xếp ôn thẻ; nhắc hạn đăng ký thi (người dùng nhập); nhắc tải dữ liệu mỗi tuần
- [x] Tiến bộ: điểm từng kỹ năng theo thời gian, dạng câu hay sai, giờ học theo tuần, số thẻ đã nhớ
- [x] Nhập điểm thi thử bên ngoài và điểm thi thật (bảng `external_scores`)
- [x] Nút "Bỏ câu này" để loại câu lỗi khỏi điểm
- [x] Test đầu vào khoảng 60 phút: Nghe, Đọc chấm ngay; Viết và Nói tự chấm theo bảng tiêu chí cho tới khi có khóa Claude
- **Xong khi:** với dữ liệu trống, ít và nhiều, Hôm nay luôn đưa ra việc mở được; số ở Tiến bộ khớp database

### Đợt 4: Nói, bản tự luyện
- [x] 10 bộ đề Part 1–3, giám khảo hỏi bằng giọng đọc, đồng hồ đúng giờ thi (chuẩn bị 1 phút, nói 2 phút)
- [x] Ghi âm trong trình duyệt, nghe lại, so với lần trước; file chỉ nằm trên máy đang dùng, xóa được
- [x] Tự chấm theo 4 tiêu chí bằng câu hỏi cụ thể; gợi ý ý, cụm từ và một câu trả lời mẫu mỗi Part 2
- [x] Để sẵn chỗ gửi ghi âm đi chấm khi có khóa
- **Xong khi:** đi trọn một lượt 11–14 phút với micro giả lập, nghe lại được, từ chối micro thì báo rõ cách bật
- **Không có trong đợt này:** điểm AI và nhận xét phát âm

### Đợt 5: Tiếng Pháp A1 và A2
- [x] Khung theo cấp A1, A2, B1, B2 cho bài học, ngữ pháp, thẻ từ, bài ngắn và đề; chọn cấp đang học, thấy tiến độ từng cấp và khoảng cách tới B2
- [x] Cách tính điểm DELF: bốn phần 25 điểm, đỗ từ 50/100 và không phần nào dưới 5
- [x] A1: thêm 2 bài phát âm, 6 bài đọc và nghe ngắn, một đề đủ bốn phần
- [x] A2: 12 chủ điểm ngữ pháp (passé composé với être và avoir, imparfait, imparfait hay passé composé, đại từ bổ ngữ, y và en, so sánh, mệnh lệnh, tương lai đơn, qui và que, động từ phản thân, từ nối thời gian, số lượng), 350 từ, 12 bài ngắn, một đề đủ bốn phần
- [x] Nghe và Đọc chấm ngay; Viết và Nói có bài mẫu và bảng tự chấm
- [x] Giọng đọc cho thẻ từ hai tiếng, thay giọng trình duyệt
- [x] Tìm thêm giọng nam tiếng Pháp cho hội thoại (Kokoro chỉ có một giọng nữ): thử Piper; không được thì bài nghe chỉ có một người nói cho tới khi có khóa Gemini
- **Xong khi:** đủ nội dung trên, đề giải mù khớp, mỗi nội dung có agent khác soát

### Đợt 6: Bài giảng IELTS
- [x] Từ 8 lên 12 bài: nghe bản đồ và biểu mẫu; chọn tiêu đề đoạn và trắc nghiệm; Task 1 quy trình và bản đồ; phát triển ý và lập luận Task 2
- [ ] Thử mở lại link Thư viện: đã thử 23/12/2026, mạng của máy dựng web chặn mọi trang nên chưa kiểm được link nào. Mở thử bằng trình duyệt của người dùng, link hỏng thì ẩn
- **Xong khi:** đủ 12 bài, từng link có trạng thái đã kiểm hoặc chưa kiểm

### Đợt 7: Nhân kho cho đủ 13 tuần
| Loại | Đang có sau lượt 1 | Đích |
|---|---|---|
| Đề nghe | 4 | 6 |
| Đề đọc | 4 | 6 |
| Đề viết | 25 | 40 |
| Bộ nói | 10 | 30 |
| Bài giảng IELTS | 12 | 30 |
| Cụm từ IELTS | 326 | 600 |
| Pháp A1–A2: phát âm / từ / bài ngắn / đề | 6 / 500 / 18 / 2 | 12 / 1.000 / 48 / 5 |
- [x] Lượt 1 (27/12/2026): 2 đề nghe, 2 đề đọc, 8 đề viết, 126 cụm từ
- [ ] Chia ba lượt, mỗi lượt thêm hai đề nghe hoặc đọc kèm từ vựng và đề viết; lượt đầu ưu tiên dạng câu chưa có trong kho
- **Xong khi:** đủ bảng trên, mọi đề nghe và đọc đã giải mù
- Khoảng 11 MB âm thanh mỗi đề nghe (48 kbps). Tổng 6 đề khoảng 65 MB trong repo; nếu nặng thì chuyển sang Supabase Storage sau

### Đợt 8: Tiếng Pháp B1 (cần xong trước 9/2027)
- [ ] 12 chủ điểm ngữ pháp: conditionnel présent, câu si, subjonctif présent, plus-que-parfait, où và dont, câu gián tiếp, đại từ kép, nguyên nhân và hệ quả, mục đích, từ nối lập luận, bị động, trạng từ
- [ ] 800 từ, 24 bài ngắn, 4 đề; bài viết 160 từ nêu ý kiến; nói về một quan điểm

### Đợt 9: Tiếng Pháp B2 (cần xong trước 4/2028)
- [ ] 12 chủ điểm ngữ pháp: subjonctif sau từ nối, subjonctif passé, conditionnel passé, câu si loại ba, phối hợp thì, gérondif và phân từ, nhượng bộ và đối lập, danh từ hóa, đại từ quan hệ kép, câu nhấn mạnh, giả thuyết và mức độ chắc chắn, văn phong trang trọng
- [ ] 1.000 từ theo chủ đề xã hội, 24 bài báo và bài phát thanh ngắn, 6 đề
- [ ] Viết lập luận 250 từ (thư trang trọng, bài báo, bài góp ý) với dàn ý và bài mẫu
- [ ] Nói: trình bày quan điểm từ một văn bản ngắn rồi tranh luận, có bộ câu hỏi phản biện
- **Xong khi (Đợt 8 và 9):** đề giải mù khớp; trước khi soạn phải đối chiếu lại dạng đề mới nhất của France Éducation international

### Đường tới DELF B2
| Cấp | Giờ cộng dồn | Tới mức đó khoảng | Đợt thi |
|---|---|---|---|
| A1 | 100 | 6/2027 | không thi |
| A2 | 220 | cuối 9/2027 | 18/9/2027 rất sát; 20/11/2027 chắc hơn |
| B1 | 400 | đầu 3/2028 | 5/2028; tháng 3 rất sát |
| B2 | 600–650 | 8–10/2028 | 11/2028; dự phòng 3/2029 |

Tính theo: học nhẹ khoảng 1,25 giờ/tuần tới đầu 4/2027, sau đó 8 giờ/tuần liên tục, số giờ mỗi cấp lấy từ lộ trình DELF của người dùng. Phải thi lại IELTS hoặc nghỉ nhiều tuần thì mọi mốc lùi tương ứng. Có thể bỏ thi A2 để đi thẳng B1, B2, vì mỗi cấp là một bằng độc lập.

Dạng đề B2 (trang France Éducation international, qua kết quả tìm kiếm 23/12/2026): nghe khoảng 30 phút, đọc 1 giờ, viết 1 giờ một bài ít nhất 250 từ, nói 20 phút sau 30 phút chuẩn bị.

### Cách làm chung
- Agent soạn và agent kiểm luôn khác nhau; code dùng chung (nav, CSS, xuất dữ liệu) chỉ một người sửa để không giẫm chân nhau.
- Mỗi đợt chạy đủ test, build, luồng trình duyệt mới và cũ. Bảng mới có RLS và nằm trong phần xuất dữ liệu.
- Mỗi đợt có bảng mới sẽ thêm file SQL cần chạy khi đưa web lên mạng.

### Còn phải chờ người dùng
| Việc | Cần gì |
|---|---|
| Đưa web lên mạng | Tài khoản Supabase và Vercel, gộp nhánh vào `main` |
| Chấm Writing thật, hiệu chuẩn điểm | Khóa Claude |
| Gia sư hỏi đáp, chấm nội dung bài nói, chấm bài viết theo tiêu chí DELF | Khóa Claude |
| Nhận xét phát âm, nút "Tạo bài mới" | Khóa Gemini |
| Thi thật, điểm giáo viên chấm | Người dùng |

## Lịch học gắn với web
| Tuần | Trọng tâm |
|---|---|
| 28/12–3/1 | Test đầu vào bằng "Bài test ước band IELTS" đã có sẵn (không cần chờ web), chọn kỹ năng yếu nhất. Nếu có kỹ năng dưới 6.5 thì đổi thứ tự Phase 2–4 theo kỹ năng đó |
| 4/1–31/1 | Từng dạng câu hỏi; 3 bài Writing/tuần |
| 1/2–14/2 | Quanh Tết: chỉ ôn thẻ và nghe |
| 15/2–14/3 | Làm theo giờ thi; đề đầy đủ 2 tuần/lần |
| 15/3 tới ngày thi | Đề đầy đủ hằng tuần, sửa lỗi lặp |

Đăng ký thi khi 2 đề bên ngoài gần nhất đạt từ 7.5 và không kỹ năng nào dưới 7.0. Nếu tới giữa 3/2027 chưa đạt, lùi lần 1 sang 5/2027. Bỏ DELF A1 ngày 15/5/2027 (vốn là tùy chọn), giữ A2 ngày 18/9/2027, lùi sang 20/11/2027 nếu chưa đủ giờ.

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
| Đích tiếng Pháp là DELF B2, làm nội dung dần theo cấp | Người dùng chốt 23/12/2026; nội dung B1–B2 chưa dùng tới trước 9/2027 nên soạn sau A1–A2 |
| Bỏ IELTS General | Du học cần Academic |
| Claude chấm, Gemini lo âm thanh và tạo bài | Có tầng miễn phí, nghe được file ghi âm; giảm chi phí âm thanh |
| Mỗi lỗi giải thích cả cách dùng, ngữ pháp, từ vựng | Người dùng yêu cầu 22/12/2026 |
| Lịch hằng ngày dùng Cron của Vercel, không dùng Vercel Schedules | Schedules còn beta, đội chưa được bật thì deploy lỗi |
| Đăng nhập bằng mật khẩu, tài khoản tạo tay | Một người dùng, không phụ thuộc email gửi link |
| Giọng đọc bài nghe dùng Kokoro, tạo sẵn thành mp3 | Không cần khóa, không tốn phí mỗi lượt; đã thử chạy được 23/12/2026 |
| Gia sư dùng Sonnet 5.6, chấm bài dùng Opus 5.6 | Giữ tổng dưới 10 USD |

## Cải tiến sau khi lên mạng (25/12/2026)

Rà theo góc nhìn học hằng ngày. Điều kiện chung: không thêm chi phí, không cần khóa, không cần chạy SQL.

| # | Thiếu gì | Làm gì | Xong khi |
|---|---|---|---|
| C1 ✓ | Bài Viết không có ai chấm vì chưa có khóa Claude | Chép đề, bài và luật chấm sang Gemini hoặc Claude; dán câu trả lời về, web dựng band, thẻ lỗi, so với lần trước, đưa lỗi vào Sổ lỗi | Dán câu trả lời ra kết quả như chấm bằng API; dán nhầm bài thì báo |
| C2 ✓ | Bài Nói và bài Viết tiếng Pháp chỉ tự chấm; lỗi thầy cô chỉ ra không có chỗ ghi | Tải bản ghi thành một file, chép lời nhờ sửa, dán lỗi hoặc tự gõ lỗi vào Sổ lỗi | Lỗi thêm tay quay lại ôn đúng lịch, cả hai tiếng |
| C3 ✓ | Làm xong đề nghe là hết bài để luyện tai | Nghe chép chính tả từng câu từ băng đã có, chỉ mở phần đã làm | Chỉ rõ từ nghe sai, thiếu; nhớ lượt đã xong |
| C4 ✓ | Thư viện 41 nguồn không biết bắt đầu từ đâu; âm thanh tải lại mỗi lần | Đánh dấu nguồn nên dùng trước; cho trình duyệt giữ file âm thanh | Mỗi kỹ năng có một nguồn dùng trước |

Để sau, vì cần chạy thêm một file SQL: lưu từ mới gặp khi đọc thành thẻ từ của riêng mình.

## Errors Encountered
| Error | Resolution |
|-------|------------|
| `supabase migration new` treo vì chờ dữ liệu từ stdin | Thêm `</dev/null` khi chạy trong script |
| Thẻ meter chỉ đầy nửa chiều cao, sửa CSS lần đầu không ăn | Thay bằng component `Bar` |
| Giọng Pháp đọc “dos” thành âm vô nghĩa | Bộ phiên âm chuyển sang tiếng Anh; thêm bảng `FRENCH` trong `scripts/audio/voices.py`, gặp từ mới thì dừng |
| Không mở được 40 link tài liệu từ máy này (mạng chặn) | Kiểm bằng công cụ web khác ở Phase 5; link chưa kiểm thì không đưa vào |
