"use client";

import { useSpeech, type SpeechLang } from "../../use-speech";

export function SayArea({ html }: { html: string }) {
  const { say, problem } = useSpeech();
  const onClick = (event: React.MouseEvent) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>("button.say");
    if (button) say(button.textContent ?? "", button.lang as SpeechLang);
  };
  return (
    <>
      <p role="status" className={problem ? "error" : "muted"} hidden={!problem && !html.includes('class="say"')}>
        {problem || "Bấm vào chữ có gạch chấm để nghe. Giọng máy đọc, dùng để nhận âm; nhịp nói thật nên nghe thêm trong Thư viện."}
      </p>
      <article className="lesson" onClick={onClick} dangerouslySetInnerHTML={{ __html: html }} />
    </>
  );
}
