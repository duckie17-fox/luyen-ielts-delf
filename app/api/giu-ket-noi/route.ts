import { createClient } from "@supabase/supabase-js";
import { supabaseKey, supabaseUrl } from "@/lib/env";

// Vercel gọi mỗi ngày một lần (vercel.json) để Supabase miễn phí không bị tạm dừng sau một tuần.
export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return new Response("Unauthorized", { status: 401 });
  }
  const db = createClient(supabaseUrl(), supabaseKey(), { auth: { persistSession: false } });
  const { data, error } = await db.rpc("ping");
  if (error) {
    console.error("giu-ket-noi", error.message);
    return new Response("Database error", { status: 502 });
  }
  return Response.json({ ok: true, at: data });
}
