"use client";

import {
  BookOpenText, CalendarCheck, ChartLine, GraduationCap, Headphones, Layers, Library, LogOut, Menu, Mic, NotebookPen,
  PanelLeftClose, PanelLeftOpen, PenLine, PencilLine, Route, Settings, SpellCheck, type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { signOut } from "./actions";
import { Bar } from "./bar";
import { Mark } from "./mark";

/** more: phần thêm cho trình đọc màn hình và chú thích khi thu gọn, để phân biệt hai mục trùng tên. */
type Item = { href: string; label: string; icon: LucideIcon; more?: string };
const HOME: Item = { href: "/", label: "Hôm nay", icon: CalendarCheck };
const VOCAB: Item = { href: "/tu-vung", label: "Từ vựng", icon: Layers };
const ERRORS: Item = { href: "/so-loi", label: "Sổ lỗi", icon: NotebookPen };
const PROGRESS: Item = { href: "/tien-bo", label: "Tiến bộ", icon: ChartLine };
const SETTINGS: Item = { href: "/cai-dat", label: "Cài đặt", icon: Settings };
const GROUPS: { title?: string; short?: string; items: Item[] }[] = [
  { items: [HOME, PROGRESS] },
  {
    title: "IELTS", short: "IELTS",
    items: [
      { href: "/nghe", label: "Nghe", icon: Headphones },
      { href: "/doc", label: "Đọc", icon: BookOpenText },
      { href: "/viet", label: "Viết", icon: PenLine },
      { href: "/noi", label: "Nói", icon: Mic },
      { href: "/bai-hoc", label: "Bài giảng", icon: GraduationCap },
    ],
  },
  {
    title: "Tiếng Pháp", short: "DELF",
    items: [
      { href: "/delf", label: "Lộ trình", icon: Route, more: "tiếng Pháp" },
      { href: "/delf/nghe", label: "Nghe", icon: Headphones, more: "tiếng Pháp" },
      { href: "/delf/doc", label: "Đọc", icon: BookOpenText, more: "tiếng Pháp" },
      { href: "/delf/viet", label: "Viết", icon: PenLine, more: "tiếng Pháp" },
      { href: "/delf/noi", label: "Nói", icon: Mic, more: "tiếng Pháp" },
    ],
  },
  {
    title: "Tiếng Trung", short: "Trung",
    items: [{ href: "/trung", label: "Viết chữ", icon: PencilLine, more: "tiếng Trung" }],
  },
  {
    title: "Ôn tập", short: "Ôn",
    items: [VOCAB, ERRORS, { href: "/ngu-phap", label: "Ngữ pháp", icon: SpellCheck }, { href: "/thu-vien", label: "Thư viện", icon: Library }],
  },
];
// Điện thoại chủ yếu để ôn nhanh nên thanh dưới giữ bốn trang hay mở nhất.
const QUICK = [HOME, VOCAB, ERRORS, PROGRESS];
const HREFS = [...GROUPS.flatMap(({ items }) => items), SETTINGS].map(({ href }) => href);

export function Nav({ due, week, compact: initial }: {
  due: Record<string, number>; week: { done: number; goal: number; text: string }; compact: boolean;
}) {
  // Bài học tiếng Pháp, tiếng Trung mở từ trang của tiếng đó nên thuộc về mục đó.
  const path = usePathname().replace(/^\/bai-hoc\/fr-/, "/delf/bai-").replace(/^\/bai-hoc\/zh-/, "/trung/bai-");
  const task = useSearchParams().get("phan");
  const pathname = path === "/delf/bai-tap" ? `/delf/${task}` : path;
  // Mục khớp dài nhất thắng, để /delf/nghe không làm sáng cả Lộ trình.
  const here = HREFS.filter((href) => pathname === href || (href !== "/" && pathname.startsWith(`${href}/`)))
    .sort((a, b) => b.length - a.length)[0];
  const menu = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(initial);
  // Đang ở trang không có trên thanh dưới thì sáng nút Tất cả.
  const elsewhere = !QUICK.some(({ href }) => href === here);
  const close = () => { if (menu.current?.matches(":popover-open")) menu.current.hidePopover(); };
  const toggle = () => {
    // Nhớ bằng cookie để lần mở sau máy chủ vẽ đúng ngay, không bị giật.
    document.cookie = `thanh-ben=${compact ? "rong" : "gon"}; path=/; max-age=31536000; samesite=lax`;
    setCompact(!compact);
  };
  const link = ({ href, label, icon: Icon, more }: Item) => (
    <Link
      key={href} href={href} onClick={close} title={compact ? `${label}${more ? ` ${more}` : ""}` : undefined}
      aria-current={href !== here ? undefined : pathname === href ? "page" : "true"}
    >
      <Icon aria-hidden />
      <span className="label">{label}{more && <span className="sr"> {more}</span>}</span>
      {due[href] > 0 && <span className="due">{due[href]}<span className="sr"> tới hạn ôn</span></span>}
    </Link>
  );
  return (
    <>
      {/* Máy tính: cột bên trái luôn hiện. Điện thoại: mở bằng nút Tất cả. */}
      <div className={compact ? "side compact" : "side"} id="muc-luc" popover="auto" ref={menu}>
        <div className="side-top">
          <Link className="brand" href="/" onClick={close} aria-label="IELTS 7,5, DELF B2: về trang Hôm nay">
            <Mark />
            <span className="label">IELTS <b>7,5</b><br />DELF <b>B2</b></span>
          </Link>
          <button type="button" className="fold" onClick={toggle} aria-expanded={!compact} aria-label="Mở rộng thanh bên" title={compact ? "Mở rộng" : "Thu gọn"}>
            {compact ? <PanelLeftOpen aria-hidden /> : <PanelLeftClose aria-hidden />}
          </button>
        </div>
        <nav aria-label="Chính">
          {GROUPS.map(({ title, short, items }) => (
            <div key={title ?? "dau"} role={title && "group"} aria-label={title}>
              {title && <p aria-hidden>{compact ? <><span className="full">{title}</span><span className="short">{short}</span></> : title}</p>}
              {items.map(link)}
            </div>
          ))}
        </nav>
        <div className="side-foot">
          <Link className="week-mini" href="/" onClick={close} title={compact ? `Tuần này: ${week.text}` : undefined}>
            <span className="label"><span>Tuần này</span> <span>{week.text}</span></span>
            <Bar value={week.done} max={week.goal} label="Giờ học tuần này" />
          </Link>
          <div className="side-account">
            {link(SETTINGS)}
            <form action={signOut}><button aria-label="Đăng xuất" title="Đăng xuất"><LogOut aria-hidden /></button></form>
          </div>
        </div>
      </div>
      <nav className="quick" aria-label="Mở nhanh">
        {QUICK.map(link)}
        <button type="button" popoverTarget="muc-luc" data-here={elsewhere || undefined}><Menu aria-hidden /><span className="label">Tất cả</span></button>
      </nav>
    </>
  );
}
