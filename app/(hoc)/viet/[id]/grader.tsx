"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useTransition } from "react";
import { grade } from "../actions";

export function Grader({ id, canGrade, autoStart, busy }: {
  id: number; canGrade: boolean; autoStart: boolean; busy: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const started = useRef(false);

  const start = useCallback(() => {
    setError("");
    // Bỏ ?cham=1 để tải lại trang không tự chấm thêm lần nữa.
    window.history.replaceState(null, "", `/viet/${id}`);
    startTransition(async () => {
      try {
        const result = await grade(id);
        if (result.status === "failed") setError(result.error);
        else router.refresh();
      } catch {
        setError("Mất kết nối khi đang chấm. Đợi vài phút rồi tải lại trang xem đã có kết quả chưa.");
      }
    });
  }, [id, router]);

  useEffect(() => {
    if (!autoStart || !canGrade || busy || started.current) return;
    started.current = true;
    start();
  }, [autoStart, canGrade, busy, start]);

  // Bài đang được chấm ở tab khác hoặc trước khi tải lại trang.
  const waiting = busy && !pending;
  useEffect(() => {
    if (!waiting) return;
    const timer = setInterval(() => router.refresh(), 5000);
    return () => clearInterval(timer);
  }, [waiting, router]);

  if (!canGrade) {
    return (
      <p className="notice" role="status">
        Bài đã lưu, chưa chấm được vì web chưa có khóa Claude API. Thêm khóa theo hướng dẫn trong README rồi mở lại bài này.
      </p>
    );
  }
  return (
    <div className="notice">
      <p role="status" className={error ? "error" : undefined}>
        {pending || busy ? "Đang chấm bài, có thể mất vài phút. Bài viết đã lưu." : error || "Bài đã lưu và chưa chấm."}
      </p>
      {!pending && !busy && <button className="button" onClick={start}>Chấm bài</button>}
    </div>
  );
}
