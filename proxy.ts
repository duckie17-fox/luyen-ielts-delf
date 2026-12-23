import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isAllowedEmail, supabaseKey, supabaseUrl } from "./lib/env";

// File âm thanh trong public/audio không chứa dữ liệu của người học nên không cần qua đây.
// Làm mới phiên trước khi render và chặn sớm người chưa đăng nhập.
// Đây chỉ là lớp ngoài: mỗi trang và action vẫn tự gọi requireSession().
export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });
  const supabase = createServerClient(supabaseUrl(), supabaseKey(), {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list, headers) {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
        for (const [key, value] of Object.entries(headers ?? {})) response.headers.set(key, value);
      },
    },
  });
  const { data } = await supabase.auth.getClaims();
  const signedIn = data != null && isAllowedEmail(data.claims.email);
  const atLogin = request.nextUrl.pathname === "/dang-nhap";
  if (signedIn !== atLogin) return response;

  const redirect = NextResponse.redirect(new URL(signedIn ? "/" : "/dang-nhap", request.url));
  for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
  return redirect;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|audio/|api/giu-ket-noi).*)"],
};
