"use client";

import {
  BookOpenText, CalendarCheck, ChartLine, GraduationCap, Headphones, Layers, Library, LogOut, Menu, Mic, NotebookPen,
  PanelLeftClose, PanelLeftOpen, PenLine, PencilLine, Route, Settings, SpellCheck, type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { langOfPage, STUDY_LANGS, switchTo, type StudyLang } from "@/lib/nav";
import { signOut } from "./actions";
import { Bar } from "./bar";
import { Mark } from "./mark";

/** Đường dẫn có thể kèm ?tieng=fr; khi tìm mục đang mở chỉ so phần trước dấu hỏi. */
type Item = { href: string; label: string; icon: LucideIcon };
const HOME: Item = { href: "/", label: "Hôm nay", icon: CalendarCheck };
const ERRORS: Item = { href: "/so-loi", label: "Sổ lỗi", icon: NotebookPen };
const PROGRESS: Item = { href: "/tien-bo", label: "Tiến bộ", icon: ChartLine };
const SETTINGS: Item = { href: "/cai-dat", label: "Cài đặt", icon: Settings };
const SHARED = [HOME, PROGRESS, ERRORS];
const skills = (base: string): Item[] => [
  { href: `${base}/nghe`, label: "Nghe", icon: Headphones },
  { href: `${base}/doc`, label: "Đọc", icon: BookOpenText },
  { href: `${base}/viet`, label: "Viết", icon: PenLine },
  { href: `${base}/noi`, label: "Nói", icon: Mic },
];
const reviews = (query: string): Item[] => [
  { href: `/tu-vung${query}`, label: "Từ vựng", icon: Layers },
  { href: `/ngu-phap${query}`, label: "Ngữ pháp", icon: SpellCheck },
  { href: `/thu-vien${query}`, label: "Thư viện", icon: Library },
];
const MENUS: Record<StudyLang, Item[]> = {
  en: [...skills(""), ...reviews(""), { href: "/bai-hoc", label: "Bài giảng", icon: GraduationCap }],
  fr: [{ href: "/delf", label: "Lộ trình", icon: Route }, ...skills("/delf"), ...reviews("?tieng=fr")],
  zh: [{ href: "/trung", label: "Viết chữ", icon: PencilLine }, { href: "/trung/bai-hoc", label: "Bài học", icon: GraduationCap }],
};
/** Thẻ học hằng ngày của từng tiếng, có mặt trên thanh dưới của điện thoại. */
const DAILY: Record<StudyLang, Item> = { en: MENUS.en[4], fr: MENUS.fr[5], zh: MENUS.zh[0] };
const base = (href: string) => href.split("?")[0];

export function Nav({ due, week, compact: initial, lang: remembered }: {
  due: Record<string, number>; week: { done: number; goal: number; text: string }; compact: boolean; lang: StudyLang;
}) {
  const path = usePathname();
  const query = useSearchParams();
  const pageLang = langOfPage(path, query);
  const [lang, setLang] = useState(pageLang ?? remembered);
  if (pageLang && pageLang !== lang) setLang(pageLang);
  useEffect(() => { document.cookie = `tieng=${lang}; path=/; max-age=31536000; samesite=lax`; }, [lang]);

  // Bài học tiếng Pháp mở từ trang Lộ trình, bài tiếng Trung mở từ trang Bài học của tiếng Trung.
  const place = path === "/delf/bai-tap" ? `/delf/${query.get("phan")}`
    : path.replace(/^\/bai-hoc\/fr-/, "/delf/bai-").replace(/^\/bai-hoc\/zh-/, "/trung/bai-hoc/");
  // Mục khớp dài nhất thắng, để /delf/nghe không làm sáng cả Lộ trình.
  const here = [...SHARED, ...MENUS[lang], SETTINGS].map(({ href }) => href)
    .filter((href) => place === base(href) || (href !== "/" && place.startsWith(`${base(href)}/`)))
    .sort((a, b) => base(b).length - base(a).length)[0];
  const menu = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(initial);
  // Đang ở trang không có trên thanh dưới thì sáng nút Tất cả.
  const quick = [HOME, DAILY[lang], ERRORS, PROGRESS];
  const elsewhere = !quick.some(({ href }) => href === here);
  const close = () => { if (menu.current?.matches(":popover-open")) menu.current.hidePopover(); };
  const toggle = () => {
    // Nhớ bằng cookie để lần mở sau máy chủ vẽ đúng ngay, không bị giật.
    document.cookie = `thanh-ben=${compact ? "rong" : "gon"}; path=/; max-age=31536000; samesite=lax`;
    setCompact(!compact);
  };
  const link = ({ href, label, icon: Icon }: Item) => (
    <Link
      key={href} href={href} onClick={close} title={compact ? label : undefined}
      aria-current={href !== here ? undefined : place === base(href) ? "page" : "true"}
    >
      <Icon aria-hidden />
      <span className="label">{label}</span>
      {due[href] > 0 && <span className="due">{due[href]}<span className="sr"> tới hạn ôn</span></span>}
    </Link>
  );
  return (
    <>
      {/* Máy tính: cột bên trái luôn hiện. Điện thoại: mở bằng nút Tất cả. */}
      <div className={compact ? "side compact" : "side"} id="muc-luc" popover="auto" ref={menu}>
        <div className="side-top">
          <Link className="brand" href="/" onClick={close} aria-label="Học Tiếng: về trang Hôm nay">
            <Mark />
            <span className="label">Học Tiếng</span>
          </Link>
          <button type="button" className="fold" onClick={toggle} aria-expanded={!compact} aria-label="Mở rộng thanh bên" title={compact ? "Mở rộng" : "Thu gọn"}>
            {compact ? <PanelLeftOpen aria-hidden /> : <PanelLeftClose aria-hidden />}
          </button>
        </div>
        <nav aria-label="Chính">
          <div>{SHARED.map(link)}</div>
          <div className="lang-pick" role="group" aria-label="Chọn tiếng đang học">
            {(Object.keys(STUDY_LANGS) as StudyLang[]).map((key) => (
              <Link key={key} href={switchTo(key, path)} aria-current={key === lang ? "true" : undefined}>
                <span className="sr">Tiếng </span>{STUDY_LANGS[key]}
                {key !== lang && due[DAILY[key].href] > 0 && <span className="dot"><span className="sr">, có thẻ tới hạn ôn</span></span>}
              </Link>
            ))}
          </div>
          <div role="group" aria-label={`Tiếng ${STUDY_LANGS[lang]}`}>{MENUS[lang].map(link)}</div>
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
        {quick.map(link)}
        <button type="button" popoverTarget="muc-luc" data-here={elsewhere || undefined}><Menu aria-hidden /><span className="label">Tất cả</span></button>
      </nav>
    </>
  );
}
