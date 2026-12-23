"use client";

import { useEffect, useState } from "react";
import { dayInVietnam } from "@/lib/dates";
import { deleteRecording, listRecordings, type Recording } from "@/lib/recordings";
import { ClipPlayer, mmss } from "../clip-player";

/** Các lần ghi âm trước của một bộ đề. version đổi thì đọc lại danh sách. */
export function Recordings({ set, version = 0 }: { set: string; version?: number }) {
  const [list, setList] = useState<Recording[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let current = true;
    listRecordings(set).then((items) => { if (current) setList(items); }, () => { if (current) setError("Trình duyệt không cho đọc bản ghi cũ."); });
    return () => { current = false; };
  }, [set, version]);

  if (error) return <p className="error">{error}</p>;
  if (!list) return null;
  if (list.length === 0) return <p className="muted">Chưa có bản ghi nào. Bản ghi chỉ nằm trên trình duyệt này, không gửi đi đâu.</p>;
  return (
    <>
      <p className="muted">Bản ghi chỉ nằm trên trình duyệt này. Xóa dữ liệu trình duyệt là mất.</p>
      {list.map((recording, i) => (
        <details key={recording.id} className="section-details" open={i === 0 && version > 0}>
          <summary>{dayInVietnam(recording.at)}, {recording.title}, {recording.clips.length} câu</summary>
          <ol className="clips">
            {recording.clips.map((clip, n) => (
              <li key={n}>
                <span lang={recording.set.startsWith("delf") ? "fr" : "en"}>{clip.question}</span> <span className="muted">{mmss(clip.seconds)}</span>
                <ClipPlayer blob={clip.blob} label={`Câu trả lời ${n + 1}`} />
              </li>
            ))}
          </ol>
          <button className="link-button" onClick={async () => {
            if (!confirm("Xóa bản ghi này? Không lấy lại được.")) return;
            try {
              await deleteRecording(recording.id);
              setList((items) => items!.filter((item) => item.id !== recording.id));
            } catch {
              setError("Chưa xóa được bản ghi.");
            }
          }}>Xóa bản ghi</button>
        </details>
      ))}
    </>
  );
}
