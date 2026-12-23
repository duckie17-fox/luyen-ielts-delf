"use client";

import { useRef } from "react";

const ACCENTS = [..."éèêëàâçîïôùûœ"];

/** Ô gõ câu trả lời; tiếng Pháp có thêm hàng nút chữ có dấu. */
export function AccentInput({ label, value, onChange, lang, readOnly = false, long = false }: {
  label: string; value: string; onChange: (value: string) => void; lang: string; readOnly?: boolean; long?: boolean;
}) {
  const field = useRef<HTMLInputElement & HTMLTextAreaElement>(null);
  const type = (accent: string) => {
    const box = field.current!;
    const start = box.selectionStart ?? value.length;
    onChange(value.slice(0, start) + accent + value.slice(box.selectionEnd ?? start));
    requestAnimationFrame(() => {
      box.focus();
      box.setSelectionRange(start + accent.length, start + accent.length);
    });
  };
  const shared = {
    ref: field, value, readOnly, lang, autoFocus: true, autoComplete: "off", autoCapitalize: "off", autoCorrect: "off",
    spellCheck: false, onChange: (event: { target: { value: string } }) => onChange(event.target.value),
  };
  return (
    <>
      <label>
        {label}
        {long ? <textarea rows={2} {...shared} onKeyDown={(event) => {
          if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
          event.preventDefault();
          event.currentTarget.form?.requestSubmit();
        }} /> : <input {...shared} />}
      </label>
      {lang === "fr" && !readOnly && (
        <div className="accents" role="group" aria-label="Chữ có dấu">
          {ACCENTS.map((accent) => <button key={accent} type="button" onClick={() => type(accent)}>{accent}</button>)}
        </div>
      )}
    </>
  );
}
