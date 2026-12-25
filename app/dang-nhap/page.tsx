import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function LoginPage() {
  return (
    <div className="login">
      <div className="login-board">
        <h1>IELTS <span>7,5</span><br />DELF <span>B2</span></h1>
        <p>Sổ luyện thi của riêng anh. Bài làm, lỗi sai và lịch ôn vẫn còn nguyên từ lần trước.</p>
      </div>
      <main>
        <h2>Vào học tiếp</h2>
        <LoginForm />
      </main>
    </div>
  );
}
