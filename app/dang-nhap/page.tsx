import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function LoginPage() {
  return (
    <div className="login">
      <main>
        <h1>Luyện IELTS và DELF</h1>
        <LoginForm />
      </main>
    </div>
  );
}
