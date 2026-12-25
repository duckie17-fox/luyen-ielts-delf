"use client";

import { useState } from "react";

/** Chép một tin nhắn dài. Trình duyệt chặn clipboard thì mở ô chữ để tự chép. */
export function CopyButton({ text, label, quiet = false }: { text: string; label: string; quiet?: boolean }) {
  const [state, setState] = useState<"" | "copied" | "blocked">("");
  return (
    <>
      <button type="button" className={quiet ? "button quiet" : "button"} onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setState("copied");
        } catch {
          setState("blocked");
        }
      }}>{state === "copied" ? "✓ Đã chép" : label}</button>
      <span className="sr" role="status">{state === "copied" ? "Đã chép" : ""}</span>
      {state === "blocked" && (
        <label className="wide">
          Trình duyệt chặn chép tự động. Bấm vào ô, chọn hết rồi chép:
          <textarea rows={4} readOnly value={text} onFocus={(event) => event.target.select()} />
        </label>
      )}
    </>
  );
}

const APPS = [["Gemini", "https://gemini.google.com/app"], ["Claude", "https://claude.ai/new"]] as const;

export function ChatLinks({ only }: { only?: "Gemini" }) {
  const apps = APPS.filter(([name]) => !only || name === only);
  return <>{apps.map(([name, url], i) => (
    <span key={name}>{i > 0 && " hoặc "}<a href={url} target="_blank" rel="noreferrer">{name}</a></span>
  ))}</>;
}
