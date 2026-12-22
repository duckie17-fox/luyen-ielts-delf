"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="section">
      <h1>Chưa tải được dữ liệu</h1>
      <p>Dữ liệu đã lưu vẫn còn nguyên. Kiểm tra mạng rồi thử lại.</p>
      <div><button className="button" onClick={reset}>Thử lại</button></div>
    </section>
  );
}
