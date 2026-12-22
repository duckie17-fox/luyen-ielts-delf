"use client";

import dynamic from "next/dynamic";

// Bài nháp nằm trong trình duyệt nên chỉ dựng ô viết ở phía trình duyệt.
export const EditorLoader = dynamic(() => import("./editor").then((module) => module.Editor), {
  ssr: false,
  loading: () => <p className="muted">Đang mở bài nháp…</p>,
});
