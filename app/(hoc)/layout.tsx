import { cookies } from "next/headers";
import { requireSession } from "@/lib/auth";
import { readWeek } from "@/lib/week";
import { Nav } from "./nav";

const clock = (minutes: number) => `${Math.floor(minutes / 60)}h${String(Math.round(minutes % 60)).padStart(2, "0")}`;

export default async function StudyLayout({ children }: { children: React.ReactNode }) {
  const { supabase } = await requireSession();
  const [{ done, goal, dueErrors, dueCards, dueHanzi }, jar] = await Promise.all([readWeek(supabase), cookies()]);
  return (
    <div className="shell">
      <a className="skip" href="#noi-dung">Tới nội dung chính</a>
      <Nav
        due={{ "/so-loi": dueErrors, "/tu-vung": dueCards, "/trung": dueHanzi }} compact={jar.get("thanh-ben")?.value === "gon"}
        week={{ done, goal, text: `${clock(done)} / ${clock(goal)}` }}
      />
      <main className="page" id="noi-dung">{children}</main>
    </div>
  );
}
