import { getSession } from "@/lib/auth";
import { todayInVietnam } from "@/lib/dates";
import { exportAll } from "@/lib/export";

export async function GET() {
  const session = await getSession();
  if (!session) return new Response("Chưa đăng nhập", { status: 401 });
  const data = await exportAll(session.supabase);
  return new Response(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="luyen-thi-${todayInVietnam()}.json"`,
      "Cache-Control": "private, no-store",
    },
  });
}
