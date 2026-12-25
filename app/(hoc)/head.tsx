import Link from "next/link";

/** Dải bảng xanh đầu mỗi trang. children là phần bên phải: số liệu chính hoặc bộ chọn. below là hàng trải hết bề ngang. */
export function Head({ title, lead, back, lang, below, children }: {
  title: string; lead?: React.ReactNode; back?: { href: string; label: string }; lang?: string; below?: React.ReactNode; children?: React.ReactNode;
}) {
  return (
    <header className="head">
      <div className="head-text">
        {back && <p className="back"><Link href={back.href}>← {back.label}</Link></p>}
        <h1 lang={lang}>{title}</h1>
        {lead && <p className="lead">{lead}</p>}
      </div>
      {children && <div className="head-side">{children}</div>}
      {below}
    </header>
  );
}
