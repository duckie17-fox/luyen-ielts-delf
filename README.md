# Luyện IELTS và DELF

Website tự học của một người dùng: IELTS Academic và tiếng Pháp. Kế hoạch ở [task_plan.md](task_plan.md), nhật ký ở [progress.md](progress.md).

## Đưa web lên mạng

Làm một lần. Tên nút trên Supabase và Vercel có thể khác chút so với dưới đây.

### 1. Supabase (dữ liệu và đăng nhập)

1. Tạo **project mới**, gói Free, vùng **Southeast Asia (Singapore)**. Không dùng chung với project đang có.
2. **Authentication > Sign In / Providers:** tắt **Allow new users to sign up**. Làm bước này trước bước 3.
3. **Authentication > Users > Add user:** tạo tài khoản với email của mình, mật khẩu từ 10 ký tự, chọn tự xác nhận email.
4. **SQL Editor:** mở từng file trong `supabase/migrations/` theo thứ tự tên, dán vào và bấm Run. Mỗi file chỉ chạy một lần.
5. **Project Settings > API Keys:** chép **Project URL** và **Publishable key**. Web không cần secret key, đừng đưa khóa đó cho ai.

### 2. Vercel (chạy web)

1. Gộp nhánh này vào `main` trên GitHub.
2. **Add New > Project**, chọn repo `luyen-ielts-delf`, gói Hobby.
3. Thêm các biến môi trường trong [.env.example](.env.example), rồi bấm Deploy. `CRON_SECRET` là chuỗi ngẫu nhiên tự đặt, từ 16 ký tự.

### 3. Kiểm lại

- Đăng nhập được bằng email của mình; email khác bị từ chối.
- Ghi thử một buổi học, tải lại trang, buổi đó vẫn còn.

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
- Bảng mới: bật RLS, cấp quyền tối thiểu, thêm vào `EXPORT_TABLES` trong `lib/export.ts`. `npm test` báo lỗi nếu quên.
- Mọi trang và server action gọi `requireSession()` trước tiên.
