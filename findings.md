# Findings

## Người dùng (đọc từ tài liệu của chính họ, 22/12/2026)
- IELTS **Academic**, đích **7.5, không kỹ năng nào < 7.0** (tối thiểu 7.0 / không < 6.5). Chưa có điểm IELTS. Thi lần 1: 3–4/2027; lần 2: 5–6/2027. (Du Học Thạc Sĩ, mục 7 và 10)
- Tiếng Pháp: từ số 0, lộ trình ~8 giờ/tuần từ 1/2027. DELF A1 15/5/2027 (tùy chọn), A2 18/9/2027 (đăng ký 16–27/8), B1 3–5/2028, B2 11/2028–3/2029.
- Kế hoạch kỹ năng cá nhân: thêm 3–4 giờ/tuần, 22/12/2026–21/3/2027. Đi làm toàn thời gian.
- **Xung đột:** 1–6/2027 có IELTS + tiếng Pháp 8h + kỹ năng 3,5h cùng lúc.
- Tết 2027: mùng 1 là 6/2/2027.

## Kỹ thuật
- Trang claude.ai: gọi Claude bằng quota của người xem, dữ liệu lưu online theo tài khoản, không cần server.
- Giọng đọc `tts` và đọc chính tả `dictation`: chỉ trình duyệt nhân Chromium trên máy tính/app desktop. Safari, Firefox, app điện thoại: không có; cần phương án dự phòng.
- Dictation chỉ trả về chữ, không có âm thanh => không chấm phát âm thật được.
- Không được tự chấm mà coi là điểm thật: mọi band AI là ước lượng.

## Link tài liệu
- Trợ lý đọc 40 link: KHÔNG link nào mở được từ máy này (mạng chặn), nên chưa link nào được xác minh trực tiếp. Phải kiểm bằng tìm kiếm web, hoặc xin mở mạng.
- Đã thấy trong kết quả tìm kiếm trước đó: British Council (IELTS Ready, LearnEnglish), BBC 6 Minute English, TV5MONDE Apprendre, RFI Français facile, Lawless French, Le Point du FLE, Digischool FLE, FEI đề mẫu B2.

## Trả lời của người dùng, lượt 1 (22/12/2026)
- Ưu tiên: IELTS chính (~80%), Pháp nhẹ 10–15 phút/ngày tới khi thi xong IELTS.
- Tiếng Anh tự đánh giá: khoảng 7.0 trở lên (chưa có điểm thi thật => vẫn cần test đầu vào để biết kỹ năng nào kéo điểm).
- Nền tảng: **website riêng** (không chọn trang claude.ai dù em khuyên) => cần hosting, DB, auth, API key; ghi chú kỹ thuật claude.ai ở trên không còn áp dụng.
- Thiết bị: laptop, Chrome/Edge.

## Trả lời của người dùng, lượt 2 (22/12/2026)
- Ngân sách: **dưới 10 USD/tháng** (AI + giọng nói). Giờ học: 8–10 giờ/tuần gồm cả Pháp.
- Tài liệu cần: bài tập làm ngay trên web, thư viện link chọn lọc, bài giảng và từ vựng. KHÔNG chọn: nạp PDF/audio riêng.
- Tiếng Pháp bản đầu: nền A1 (phát âm, từ vựng, bài ngắn); đủ 4 kỹ năng A1–A2 trước kỳ thi IELTS; B1–B2 sau.

## Giá và giới hạn dịch vụ (kiểm tra 22/12/2026)
- Claude API (bảng giá lưu 10/12/2026), USD cho 1 triệu token vào/ra: Opus 5.6 4/20; Sonnet 5.6 2/10; Haiku 5.5 0,10/0,50. Batch giảm 50%.
- Vercel Hobby: miễn phí, chỉ dùng cá nhân phi thương mại; function tối đa 300 giây. https://vercel.com/docs/plans/hobby
- Supabase Free: DB 500 MB, 2 project, **tự tạm dừng sau 1 tuần không dùng**. https://supabase.com/pricing ; file 1 GB (nguồn bên thứ ba).
- Azure Speech F0: 5 giờ nhận giọng/tháng, 0,5 triệu ký tự giọng đọc neural/tháng. https://azure.microsoft.com/en-us/pricing/details/speech/
- Azure chấm phát âm: là phần tính thêm; KHÔNG thấy nói có miễn phí trong F0. Giả định 1,3 USD/giờ (chưa chính thức, từ diễn đàn Microsoft). Ngữ điệu (prosody) chỉ có en-US.
- Tiếng Pháp chấm phát âm: lần tra trước thấy có trong bảng ngôn ngữ hỗ trợ; lần này không xác nhận lại được => thử ngay ở Phase 4.

## Gemini (người dùng báo có gói Gemini Plus, tra 22/12/2026)
- Google AI **Plus KHÔNG kèm credit API**; Pro 10 USD/tháng, Ultra 40–100 USD/tháng mới có. https://aistudio.google.com/docs/google-ai-plans ; https://aistudio.google.com/learn/use-google-ai-plan-credits-in-ai-studio
- Gemini API có tầng miễn phí riêng, không phụ thuộc gói Plus. https://ai.google.dev/gemini-api/docs/pricing . Hạn mức cụ thể không công bố rõ, nguồn bên thứ ba lệch nhau => phải đo.
- Nguồn bên thứ ba nói nội dung gửi qua tầng miễn phí được Google dùng để cải thiện sản phẩm; chưa đọc được điều khoản gốc.
- Nếu trả tiền: âm thanh đầu vào Flash khoảng 1 USD/1 triệu token (nguồn bên thứ ba), nhiều nguồn nói giá tăng khoảng gấp đôi từ 1/2027. Giả định 32 token/giây => bài nói 14 phút khoảng 0,03–0,06 USD, rẻ hơn Azure (~0,30) nhiều.
- Gemini nhận xét phát âm theo kiểu nghe rồi nhận định, không đo từng âm như Azure => phải thử so sánh ở Phase 4.

## Nguồn học và nghiên cứu (tìm 22/12/2026)
- 46 nguồn trong `content/resources.json`. BBC, TV5MONDE, RFI không cho công cụ đọc; Podcast Français Facile và Le Point du FLE chỉ thấy qua nguồn khác.
- IELTS.org có bài viết mẫu kèm band và nhận xét giám khảo (PDF): dùng hiệu chuẩn AI, không chép lên web.
- Bảng chấm A2 của FEI ghi là bảo mật, không cho thí sinh xem => chỉ dùng phần giải thích tiêu chí công khai.
- Người Việt học tiếng Anh: hay bỏ âm cuối, mạo từ, đuôi thì (SJSU, TEFL Academy, ICHUSO 2019). Tiếng Pháp: âm mũi thành [aŋ], [ɔn] (journal.hcmue.edu.vn); 66,7% cụm phụ âm đọc sai trong một nghiên cứu ở Hà Nội.
- Sửa lỗi có giải thích quy tắc: Sheen (2007) thấy tốt hơn chỉ sửa trực tiếp với mạo từ; các nghiên cứu khác không thống nhất. Vì vậy phần "thử tự sửa" để tùy chọn.

## Đích tiếng Pháp (người dùng nói 23/12/2026)
- Đích là **DELF B2**, thay cho "nền A1, B1–B2 sau" ở trên. Trong lúc ôn IELTS vẫn học tiếng Pháp nhẹ như đã chọn.
- Dạng đề B2 lấy từ trang niveau-b2 của France Éducation international qua kết quả tìm kiếm, chưa mở được trang gốc.
