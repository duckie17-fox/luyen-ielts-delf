import { useCallback, useEffect, useRef, useState } from "react";

const WHY: Record<string, string> = {
  NotAllowedError: "Trình duyệt đang chặn micro. Bấm biểu tượng bên trái thanh địa chỉ, cho phép Micro, rồi thử lại.",
  NotFoundError: "Máy chưa có micro nào. Cắm tai nghe có micro rồi thử lại.",
  NotReadableError: "Micro đang bị ứng dụng khác dùng. Đóng Zoom, Meet hoặc Teams rồi thử lại.",
};

/** Mở micro một lần cho cả buổi, ghi từng câu trả lời thành một đoạn riêng. */
export function useRecorder() {
  const [problem, setProblem] = useState("");
  const stream = useRef<MediaStream | null>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const startedAt = useRef(0);

  const close = useCallback(() => {
    if (recorder.current?.state === "recording") recorder.current.stop();
    recorder.current = null;
    stream.current?.getTracks().forEach((track) => track.stop());
    stream.current = null;
  }, []);
  useEffect(() => close, [close]);

  const openMic = async (): Promise<boolean> => {
    setProblem("");
    if (!navigator.mediaDevices || typeof MediaRecorder === "undefined") {
      setProblem("Trình duyệt này không ghi âm được. Mở bằng Chrome hoặc Edge trên máy tính.");
      return false;
    }
    try {
      stream.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      return true;
    } catch (error) {
      setProblem(WHY[(error as DOMException).name] ?? "Chưa mở được micro. Kiểm tra lại micro rồi thử lại.");
      return false;
    }
  };

  const start = () => {
    startedAt.current = Date.now();
    if (!stream.current) return;
    recorder.current = new MediaRecorder(stream.current, { audioBitsPerSecond: 48_000 });
    recorder.current.start();
  };

  /** null khi đang luyện không ghi âm. */
  const finish = () => new Promise<{ blob: Blob; seconds: number } | null>((resolve) => {
    const current = recorder.current;
    const seconds = Math.round((Date.now() - startedAt.current) / 1000);
    if (!current || current.state !== "recording") return resolve(null);
    const parts: Blob[] = [];
    current.ondataavailable = (event) => parts.push(event.data);
    current.onstop = () => resolve({ blob: new Blob(parts, { type: current.mimeType }), seconds });
    current.stop();
    recorder.current = null;
  });

  return { openMic, start, finish, close, problem };
}
