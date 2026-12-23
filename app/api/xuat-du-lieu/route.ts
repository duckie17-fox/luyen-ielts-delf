import { getSession } from "@/lib/auth";
import { todayInVietnam } from "@/lib/dates";
import { exportAll } from "@/lib/export";

export async function GET() {
  const session = await getSession();
  if (!session) return new Response("Chưa đăng nhập", { status: 401 });
  const data = await exportAll(session.supabase);
  // Trang Hôm nay dựa vào ngày này để nhắc tải dữ liệu hằng tuần.
  const { error } = await session.supabase.from("settings")
    .upsert({ user_id: session.userId, exported_at: new Date().toISOString() });
  if (error) console.error("exported_at", error.message);
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="luyen-thi-${todayInVietnam()}.json"`,
      "Cache-Control": "private, no-store",
    },
  });
}
