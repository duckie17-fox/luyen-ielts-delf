"use server";

import { redirect } from "next/navigation";
import { isAllowedEmail } from "@/lib/env";
import { createClient } from "@/lib/supabase";

export type LoginState = { error?: string; email?: string };

export async function signIn(_previous: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  // Cùng một câu cho mọi trường hợp sai, để không lộ email nào được phép.
  const wrong = { error: "Email hoặc mật khẩu chưa đúng.", email };
  if (!isAllowedEmail(email) || !password) return wrong;

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (error.code === "invalid_credentials") return wrong;
    if (error.status === 429) return { error: "Thử quá nhiều lần. Chờ vài phút rồi đăng nhập lại.", email };
    console.error("signIn", error.code, error.message);
    return { error: "Chưa kết nối được máy chủ đăng nhập. Thử lại sau ít phút.", email };
  }
  redirect("/");
}
