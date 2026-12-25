"use client";

import { Head } from "./head";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <>
      <Head title="Chưa tải được dữ liệu" lead="Dữ liệu đã lưu vẫn còn nguyên. Kiểm tra mạng rồi thử lại." />
      <div><button className="button" onClick={reset}>Thử lại</button></div>
    </>
  );
}
