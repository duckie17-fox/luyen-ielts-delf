"use client";

import { useEffect, useRef } from "react";

export const mmss = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** Nghe lại một đoạn ghi âm đang nằm trong trình duyệt. */
export function ClipPlayer({ blob, label }: { blob: Blob; label: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    const url = URL.createObjectURL(blob);
    if (audio.current) audio.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [blob]);
  return <audio ref={audio} controls preload="metadata" aria-label={label} />;
}
