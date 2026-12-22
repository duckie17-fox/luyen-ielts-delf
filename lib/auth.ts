import "server-only";
import { redirect } from "next/navigation";
import { cache } from "react";
import { isAllowedEmail } from "./env";
import { createClient } from "./supabase";

/** Kết nối của người đang đăng nhập, hoặc null. Kiểm chữ ký phiên và email được phép. */
export const getSession = cache(async () => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (!data || !isAllowedEmail(data.claims.email)) return null;
  return { supabase, userId: data.claims.sub, email: data.claims.email as string };
});

/** Gọi ở đầu mọi trang và mọi server action. */
export async function requireSession() {
  return (await getSession()) ?? redirect("/dang-nhap");
}
