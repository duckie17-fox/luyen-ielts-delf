"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Hôm nay" },
  { href: "/doc", label: "Đọc" },
  { href: "/viet", label: "Viết" },
  { href: "/so-loi", label: "Sổ lỗi" },
  { href: "/tu-vung", label: "Từ vựng" },
  { href: "/bai-hoc", label: "Bài học" },
  { href: "/thu-vien", label: "Thư viện" },
  { href: "/cai-dat", label: "Cài đặt" },
];

export function Nav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Chính">
      {LINKS.map(({ href, label }) => (
        <Link key={href} href={href} aria-current={(href === "/" ? pathname === "/" : pathname.startsWith(href)) ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
