"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { dayInVietnam, todayInVietnam } from "@/lib/dates";
import { deleteRecording, listRecordings, type Recording } from "@/lib/recordings";
import { splitForUpload, toWav } from "@/lib/wav";
import { correctionMessage } from "@/lib/writing/correction";
import { ClipPlayer, mmss } from "../clip-player";
import { ChatLinks, CopyButton } from "../copy-button";

/** Nhờ Gemini nghe và sửa: tải bản ghi thành file, chép lời nhờ, gửi cả hai. */
function AskForCorrection({ recording }: { recording: Recording }) {
  const [state, setState] = useState("");
  const lang = recording.set.startsWith("delf") ? "fr" : "en";
  const files = splitForUpload(recording.clips);
  const exam = lang === "fr" ? `DELF ${recording.set.slice(5).toUpperCase()} speaking (${recording.title})` : `IELTS Speaking (${recording.title})`;
  return (
    <details>
      <summary>Nhờ Gemini nghe và sửa</summary>
      <ol className="todo">
        {files.map((clips, i) => {
          const suffix = files.length > 1 ? ` ${i + 1}/${files.length}` : "";
          return (
            <li key={i}>
              <p>{files.length > 1 ? `Phần${suffix}: tải` : "Tải"} file ghi âm và chép lời nhờ sửa.</p>
              <div className="toolbar">
                <button type="button" className="button quiet" onClick={async () => {
                  setState("Đang ghép file…");
                  try {
                    const url = URL.createObjectURL(await toWav(clips.map((clip) => clip.blob)));
                    const link = Object.assign(document.createElement("a"), { href: url, download: `bai-noi-${todayInVietnam(new Date(recording.at))}${files.length > 1 ? `-${i + 1}` : ""}.wav` });
                    link.click();
                    setTimeout(() => URL.revokeObjectURL(url), 10_000);
                    setState("Đã tải file về máy.");
                  } catch {
                    setState("Chưa ghép được file. Thử lại bằng Chrome hoặc Edge.");
                  }
                }}>Tải file ghi âm{suffix}</button>
                <CopyButton quiet text={correctionMessage({ lang, exam, tasks: clips.map((clip) => clip.question) })} label={`Chép lời nhờ sửa${suffix}`} />
              </div>
            </li>
          );
        })}
        <li>
          Mở <ChatLinks only="Gemini" />, đính kèm file, dán lời nhờ rồi gửi{files.length > 1 && ", mỗi phần một tin nhắn vì Gemini giới hạn 10 phút âm thanh mỗi lần"}.
          Làm vậy là gửi giọng của anh cho Google.
        </li>
        <li>Đọc nhận xét, rồi <Link href={`/so-loi/them?tieng=${lang}`}>dán câu trả lời vào Sổ lỗi</Link> để ôn lại các lỗi.</li>
      </ol>
      <p role="status" className="muted">{state}</p>
    </details>
  );
}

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
  if (list.length === 0) return <p className="muted">Chưa có bản ghi nào. Bản ghi chỉ nằm trên trình duyệt này, web không gửi đi đâu.</p>;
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
          <AskForCorrection recording={recording} />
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
