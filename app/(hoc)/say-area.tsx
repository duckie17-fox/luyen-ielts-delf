"use client";

import { useSpeech, type SpeechLang } from "./use-speech";

/** Bấm vào chữ có gạch chấm (button.say) bên trong thì nghe đọc. */
export function SayArea({ html, children }: { html?: string; children?: React.ReactNode }) {
  const { say, problem } = useSpeech();
  const onClick = (event: React.MouseEvent) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>("button.say");
    if (button) void say(button.textContent ?? "", button.lang as SpeechLang);
  };
  return (
    <>
      <p role="status" className={problem ? "error" : "muted"} hidden={!problem && html !== undefined && !html.includes('class="say"')}>
        {problem || "Bấm vào chữ có gạch chấm để nghe. Giọng máy đọc, dùng để nhận âm; nhịp nói thật nên nghe thêm trong Thư viện."}
      </p>
      {html === undefined ? <div onClick={onClick}>{children}</div>
        : <article className="lesson" onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />}
    </>
  );
}
