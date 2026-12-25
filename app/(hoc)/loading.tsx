/** Hiện ngay khi bấm sang trang khác, giữ đúng khung trang để không bị giật. */
export default function Loading() {
  return (
    <>
      <header className="head">
        <div className="head-text"><p role="status" className="sr">Đang mở trang</p><div className="ghost title" /><div className="ghost" /></div>
      </header>
      <div className="split wide" aria-hidden>
        <div className="sheet ghost-sheet"><div className="ghost" /><div className="ghost" /><div className="ghost" /><div className="ghost" /></div>
        <div className="sheet ghost-sheet"><div className="ghost" /><div className="ghost" /></div>
      </div>
    </>
  );
}
