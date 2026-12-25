# Review giao diện, 25/12/2026

Người review: agent `ux-reviewer` của người dùng (repo `ba-kit-v3`), xem ảnh chụp và code, hai lượt.

## Hướng thiết kế
- Nền sáng: thanh bên trắng, đầu trang xanh dương nhạt. Một màu nhấn xanh mực cho nút, mục đang chọn và tiến độ.
- Cam chỉ dùng cho đích và việc tới hạn, đỏ chỉ dùng cho lỗi. **Không dùng xanh lá**, theo yêu cầu người dùng (bản đầu là tông xanh bảng, đã bỏ).
- Be Vietnam Pro cho giao diện, Source Serif 4 cho chữ tiếng Anh và tiếng Pháp.
- Màu, khoảng cách và thành phần dùng chung nằm trong `app/globals.css`, `head.tsx`, `band-ruler.tsx`, `nav.tsx`.

## Lượt 1: Chặn, 15 lỗi

| # | Lỗi | Xử lý |
|---|---|---|
| 1 | Mọi trang chung một khuôn, không có điểm nhấn | Đầu trang riêng, một nút chính mỗi trang |
| 2 | Hôm nay không chỉ ra việc cần làm | Đếm ngược, việc đầu tiên, thước band so với đích |
| 3, 4 | Đồng hồ, nút Nộp, bản đồ câu bị khuất khi làm bài | Chế độ thi toàn màn hình; điện thoại có tab Bài đọc / Câu hỏi |
| 5 | Trang kết quả quá dài | Mặc định chỉ hiện câu sai, bấm số câu thì bài cuộn tới dẫn chứng |
| 6 | Danh sách đề không có trạng thái | Điểm lần gần nhất và "Luyện tiếp" |
| 7 | Thanh nav bị cắt trên điện thoại | Thanh bên mới; điện thoại có thanh dưới và menu |
| 8, 9 | Biểu đồ mất tuần hiện tại, không trả lời còn xa đích bao nhiêu | Vẽ lại biểu đồ, ghi khoảng cách tới 7,5 |
| 10, 14 | "Học tiếp" mờ, bốn nút giống nhau | Một nút chính, các nút khác là nút phụ |
| 11 | Thư viện phẳng, dài | Dòng gọn, lọc theo kỹ năng. **Còn lại:** chưa đánh dấu nguồn nên dùng trước |
| 12 | Câu chữ như bản nháp | Đổi tên phần và lời dẫn |
| 13, 15 | Lệch lề, thương hiệu yếu, màn chờ trơ | Một lề chung, dấu riêng của web, khung chờ |

## Lượt 2: Đạt, không còn lỗi Cao
Đã sửa: nút Nộp ở trang Viết bị thanh dưới che, câu chữ nút bỏ câu lỗi dễ hiểu nhầm, hai bộ số ở Tiến bộ không ghi rõ nguồn,
"Tất cả" không sáng, tên phần trong test đầu vào, biểu đồ quá to ở 768px, menu điện thoại cắt mục cuối, thanh audio che đầu cột,
thanh làm bài trên điện thoại tốn hai hàng, vạch giờ không nhãn khi thu gọn.
Không sửa: nhãn "Lỗi khác" trong Sổ lỗi, vì do dữ liệu mẫu có loại lỗi không tồn tại.

## Thêm theo yêu cầu người dùng
Tiếng Pháp có bốn trang kỹ năng riêng trên nav (`/delf/nghe`, `/delf/doc`, `/delf/viet`, `/delf/noi`), cạnh trang Lộ trình theo cấp.

## Đã kiểm
Các cỡ 360, 390, 720 (tương đương phóng 200%), 768, 920, 1366, 1440, 1920px; nền sáng và tối; đi bằng phím Tab; tương phản các cặp màu chữ chính.

## Chưa kiểm
Trình đọc màn hình thật, Safari và Firefox, điện thoại thật.
