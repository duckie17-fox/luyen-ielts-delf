"use client";

import { useEffect, useState } from "react";

function read<T>(key: string, empty: T): T {
  try {
    return { ...empty, ...JSON.parse(localStorage.getItem(key) ?? "{}") };
  } catch {
    return empty;
  }
}

function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/** Bài đang làm, tự lưu trong trình duyệt, kèm đồng hồ. Chỉ dùng ở component dựng phía trình duyệt. */
export function useDraft<T extends { usedMs: number }>(key: string, empty: T, resume = false) {
  const [draft, setDraft] = useState(() => read(key, empty));
  const [running, setRunning] = useState(resume && draft.usedMs > 0);
  const [saved, setSaved] = useState(true);

  useEffect(() => {
    if (!running) return;
    let last = Date.now();
    const timer = setInterval(() => {
      const now = Date.now();
      // Tab bị ẩn có thể chỉ chạy mỗi phút một lần; máy ngủ lâu hơn thế thì không tính giờ.
      const passed = Math.min(now - last, 90_000);
      last = now;
      setDraft((current) => {
        const next = { ...current, usedMs: current.usedMs + passed };
        write(key, next); // không lưu được thì lần sửa tiếp theo sẽ báo
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running, key]);

  const change = (patch: Partial<T>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    setSaved(write(key, next));
  };
  return { draft, change, saved, running, setRunning, clear: () => localStorage.removeItem(key) };
}

/** Giờ còn lại dạng 39:58, hoặc "quá 0:12". */
export function clock(limitMinutes: number, usedMs: number) {
  const seconds = limitMinutes * 60 - Math.floor(usedMs / 1000);
  const left = Math.abs(seconds);
  return { late: seconds < 0, text: `${seconds < 0 ? "quá " : ""}${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` };
}
