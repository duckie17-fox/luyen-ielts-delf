"use client";

import { useRef, useState } from "react";
import { Bar } from "../bar";

export type Track = { src: string; seconds: number };
export type Place = { track: number; at: number };

const time = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, "0")}`;
const FAILED = "Không tải được âm thanh. Kiểm tra mạng rồi mở lại trang, câu trả lời vẫn còn.";

/** Như thi thật: phát một lần, không dừng, không tua. Rời trang rồi mở lại thì nghe tiếp từ chỗ dở. */
export function ExamPlayer({ tracks, start, onPlace, onEnd }: {
  tracks: Track[]; start: Place; onPlace: (place: Place) => void; onEnd: () => void;
}) {
  const [track, setTrack] = useState(start.track);
  const [at, setAt] = useState(start.at);
  const [failed, setFailed] = useState(false);
  const saved = useRef(start.at);
  const { src, seconds } = tracks[track];

  return (
    <div className="player">
      <audio
        key={src} src={src} autoPlay
        onLoadedMetadata={(e) => { if (track === start.track) e.currentTarget.currentTime = start.at; }}
        onTimeUpdate={(e) => {
          const now = e.currentTarget.currentTime;
          setAt(now);
          if (Math.abs(now - saved.current) > 3) {
            saved.current = now;
            onPlace({ track, at: now });
          }
        }}
        // Phím dừng trên tai nghe hay bàn phím không được làm dừng băng.
        onPause={(e) => { if (!e.currentTarget.ended) void e.currentTarget.play().catch(() => setFailed(true)); }}
        onError={() => setFailed(true)}
        onEnded={() => {
          if (track + 1 === tracks.length) return onEnd();
          saved.current = 0;
          setTrack(track + 1);
          setAt(0);
          onPlace({ track: track + 1, at: 0 });
        }}
      />
      {failed ? <p role="alert" className="error">{FAILED}</p> : (
        <>
          <span className="amount">{tracks.length > 1 && `Phần ${track + 1}/${tracks.length} · `}{time(at)} / {time(seconds)}</span>
          <Bar value={at} max={seconds} label="Đã nghe" />
        </>
      )}
    </div>
  );
}

const SPEEDS = [0.75, 0.9, 1, 1.15, 1.3];

/** Luyện tập: nghe lại, tua và đổi tốc độ thoải mái. */
export function PracticePlayer({ track }: { track: Track }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [speed, setSpeed] = useState(1);
  const [failed, setFailed] = useState(false);
  const skip = (seconds: number) => {
    if (audio.current) audio.current.currentTime = Math.max(0, audio.current.currentTime + seconds);
  };
  return (
    <div className="player">
      <audio
        ref={audio} key={track.src} src={track.src} controls preload="metadata"
        onLoadedMetadata={(e) => { e.currentTarget.playbackRate = speed; }} onError={() => setFailed(true)}
      />
      <button type="button" className="link-button" onClick={() => skip(-5)}>Lùi 5 giây</button>
      <button type="button" className="link-button" onClick={() => skip(5)}>Tới 5 giây</button>
      <label className="speed">
        Tốc độ
        <select value={speed} onChange={(e) => {
          const next = Number(e.target.value);
          setSpeed(next);
          if (audio.current) audio.current.playbackRate = next;
        }}>
          {SPEEDS.map((value) => <option key={value} value={value}>{String(value).replace(".", ",")}×</option>)}
        </select>
      </label>
      {failed && <p role="alert" className="error">{FAILED}</p>}
    </div>
  );
}
