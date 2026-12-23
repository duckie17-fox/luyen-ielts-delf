"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

type Item = { href: string; label: string; under?: { href: string; label: string }[] };

const LINKS: Item[] = [
  { href: "/", label: "Hôm nay" },
  {
    href: "/nghe", label: "IELTS",
    under: [
      { href: "/nghe", label: "Nghe" },
      { href: "/doc", label: "Đọc" },
      { href: "/viet", label: "Viết" },
      { href: "/noi", label: "Nói" },
      { href: "/bai-hoc", label: "Bài giảng" },
    ],
  },
  { href: "/delf", label: "Tiếng Pháp" },
  { href: "/ngu-phap", label: "Ngữ pháp" },
  { href: "/tu-vung", label: "Từ vựng" },
  { href: "/so-loi", label: "Sổ lỗi" },
  { href: "/tien-bo", label: "Tiến bộ" },
  { href: "/thu-vien", label: "Thư viện" },
  { href: "/cai-dat", label: "Cài đặt" },
];

const inside = (path: string, href: string) => path === href || path.startsWith(`${href}/`);

export function Nav() {
  // Bài học tiếng Pháp mở từ trang Tiếng Pháp nên thuộc về mục đó.
  const pathname = usePathname().replace(/^\/bai-hoc\/fr-/, "/delf/");
  const active = LINKS.find(({ href, under }) => (under ?? [{ href }]).some((item) => inside(pathname, item.href)));
  return (
    <>
      <nav aria-label="Chính">
        {LINKS.map((item) => (
          <Link key={item.label} href={item.href} aria-current={item === active ? (pathname === item.href ? "page" : "true") : undefined}>
            {item.label}
          </Link>
        ))}
      </nav>
      {active?.under && (
        <nav className="subnav" aria-label={active.label}>
          {active.under.map(({ href, label }) => (
            <Link key={href} href={href} aria-current={inside(pathname, href) ? "page" : undefined}>{label}</Link>
          ))}
        </nav>
      )}
    </>
  );
}
