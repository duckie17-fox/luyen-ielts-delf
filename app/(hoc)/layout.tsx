import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { signOut } from "./actions";
import { Nav } from "./nav";

export default async function StudyLayout({ children }: { children: React.ReactNode }) {
  await requireSession();
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <strong>IELTS và DELF</strong>
          <Nav />
          <div className="account">
            <Link href="/cai-dat">Cài đặt</Link>
            <form action={signOut}>
              <button className="link-button">Đăng xuất</button>
            </form>
          </div>
        </div>
      </header>
      <main className="page">{children}</main>
    </>
  );
}
