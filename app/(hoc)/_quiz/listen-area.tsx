"use client";

import { useRef } from "react";

/** Bấm vào nút có data-at thì phát đúng đoạn đó của file âm thanh rồi dừng. */
export function ListenArea({ src, children }: { src: string; children: React.ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null);
  const stop = useRef<number | null>(null);
  return (
    <div className="listen-area" onClick={(event) => {
      const button = (event.target as HTMLElement).closest<HTMLElement>("[data-at]");
      if (!button || !audio.current) return;
      stop.current = Number(button.dataset.end);
      audio.current.currentTime = Number(button.dataset.at);
      void audio.current.play();
    }}>
      <audio
        ref={audio} src={src} controls preload="metadata"
        onTimeUpdate={(e) => {
          if (stop.current !== null && e.currentTarget.currentTime >= stop.current) {
            stop.current = null;
            e.currentTarget.pause();
          }
        }}
        onSeeking={(e) => { if (stop.current !== null && e.currentTarget.currentTime > stop.current) stop.current = null; }}
      />
      {children}
    </div>
  );
}
