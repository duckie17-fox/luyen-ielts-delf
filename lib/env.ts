import "server-only";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Thiếu biến môi trường ${name}. Xem README, mục "Đưa web lên mạng".`);
  return value;
}

export const supabaseUrl = () => required("SUPABASE_URL");
export const supabaseKey = () => required("SUPABASE_PUBLISHABLE_KEY");

export function isAllowedEmail(email: unknown): boolean {
  return (
    typeof email === "string" &&
    email.trim().toLowerCase() === required("ALLOWED_EMAIL").trim().toLowerCase()
  );
}
