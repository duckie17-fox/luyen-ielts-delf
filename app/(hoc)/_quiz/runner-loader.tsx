"use client";

import dynamic from "next/dynamic";

// Bài đang làm nằm trong trình duyệt nên chỉ dựng ở phía trình duyệt.
export const RunnerLoader = dynamic(() => import("./runner").then((module) => module.Runner), {
  ssr: false,
  loading: () => <p className="muted">Đang mở bài…</p>,
});
