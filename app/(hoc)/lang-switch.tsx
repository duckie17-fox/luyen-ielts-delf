import Link from "next/link";
import { LANGS } from "@/lib/resources";

/** Chọn tiếng Anh hay tiếng Pháp, đặt ở đầu trang. */
export function LangSwitch({ lang, href }: { lang: string; href: string }) {
  return (
    <div className="filters">
      <nav aria-label="Ngôn ngữ">
        {Object.entries(LANGS).map(([key, name]) => (
          <Link key={key} href={`${href}?tieng=${key}`} aria-current={key === lang ? "true" : undefined}>{name}</Link>
        ))}
      </nav>
    </div>
  );
}
