"use client";

import type HanziWriter from "hanzi-writer";
import { useEffect, useRef, useState } from "react";

const HINT_AFTER = 3; // sai ba lần ở một nét thì nét đó được tô lên

/** Màu của web nằm trong biến CSS sáng/tối; thư viện chỉ nhận mã màu nên phải đọc giá trị thật. */
function color(node: HTMLElement, name: string) {
  const probe = node.appendChild(document.createElement("i"));
  probe.style.color = `var(${name})`;
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}

/**
 * Ô viết một chữ Hán. Hai cách viết: nhấn giữ rồi kéo, hoặc giữ Shift (hay phím cách) rồi lướt ngón tay trên trackpad.
 * guide: hiện chữ mờ để viết theo. onDone báo số nét phải nhờ gợi ý.
 */
export function HanziPad({ char, guide, onDone }: { char: string; guide: boolean; onDone: (hinted: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const writer = useRef<HanziWriter | null>(null);
  const begin = useRef<(() => void) | null>(null);
  const seen = useRef(false); // đã bấm xem cách viết
  const done = useRef(onDone);
  const [total, setTotal] = useState(0);
  const [drawn, setDrawn] = useState(0);
  const [message, setMessage] = useState("");
  const [state, setState] = useState<"loading" | "writing" | "showing" | "finished" | "failed">("loading");

  useEffect(() => { done.current = onDone; }, [onDone]);

  useEffect(() => {
    const node = box.current!;
    let alive = true;
    void (async () => {
      try {
        const [{ default: Writer }, response] = await Promise.all([
          import("hanzi-writer"), fetch(`/hanzi/${char.codePointAt(0)!.toString(16)}.json`),
        ]);
        if (!response.ok) throw new Error(String(response.status));
        const data = await response.json();
        if (!alive) return;
        const ink = color(node, "--text");
        const size = node.clientWidth; // thư viện tính tọa độ theo kích thước này nên phải đúng cỡ đang hiện
        const made = Writer.create(node, char, {
          width: size, height: size, padding: size / 16, showCharacter: false, showOutline: guide,
          strokeColor: ink, drawingColor: color(node, "--ink"), outlineColor: color(node, "--track"),
          highlightColor: color(node, "--s2"), drawingWidth: 14, delayBetweenStrokes: 250,
          charDataLoader: () => data,
        });
        writer.current = made;
        setTotal(data.strokes.length);
        begin.current = () => {
          let hinted = 0;
          setDrawn(0);
          setState("writing");
          void made.quiz({
            leniency: 1.3, showHintAfterMisses: HINT_AFTER,
            onCorrectStroke: ({ strokeNum }) => { setDrawn(strokeNum + 1); setMessage(""); },
            onMistake: ({ mistakesOnStroke, isBackwards }) => {
              if (mistakesOnStroke === HINT_AFTER) hinted++;
              setMessage(isBackwards ? "Đúng nét nhưng ngược chiều" : mistakesOnStroke >= HINT_AFTER ? "Viết theo nét vừa sáng lên" : "Chưa đúng nét này, thử lại");
            },
            onComplete: () => {
              if (!alive) return;
              setState("finished");
              setMessage("");
              done.current(seen.current ? Math.max(1, hinted) : hinted);
            },
          });
        };
        begin.current();
      } catch (error) {
        console.error("HanziPad", error);
        if (alive) setState("failed");
      }
    })();
    return () => {
      alive = false;
      writer.current?.cancelQuiz();
      writer.current = null;
      begin.current = null;
      node.replaceChildren();
    };
  }, [char, guide]);

  // Giữ phím thay cho nhấn trackpad: gửi đúng các sự kiện chuột mà thư viện đang nghe.
  useEffect(() => {
    const node = box.current!;
    const at = { x: 0, y: 0, inside: false };
    let pen = "";
    const move = (event: MouseEvent) => {
      const { left, right, top, bottom } = node.getBoundingClientRect();
      Object.assign(at, { x: event.clientX, y: event.clientY });
      at.inside = at.x >= left && at.x <= right && at.y >= top && at.y <= bottom;
    };
    const down = (event: KeyboardEvent) => {
      if ((event.key !== "Shift" && event.key !== " ") || !at.inside) return;
      if (event.key === " ") event.preventDefault(); // không cuộn trang, không bấm nhầm nút đang chọn
      if (pen || event.repeat) return;
      pen = event.key;
      node.querySelector("svg")?.dispatchEvent(new MouseEvent("mousedown", { clientX: at.x, clientY: at.y, bubbles: true }));
    };
    const lift = () => {
      if (!pen) return;
      pen = "";
      document.dispatchEvent(new MouseEvent("mouseup"));
    };
    const up = (event: KeyboardEvent) => {
      if (event.key !== pen) return;
      if (event.key === " ") event.preventDefault();
      lift();
    };
    window.addEventListener("mousemove", move);
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("blur", lift);
    return () => {
      window.removeEventListener("mousemove", move);
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("blur", lift);
    };
  }, []);

  async function show() {
    const current = writer.current;
    if (!current) return;
    seen.current = true;
    current.cancelQuiz();
    setMessage("");
    setState("showing");
    await current.animateCharacter();
    if (writer.current !== current) return;
    await current.hideCharacter();
    if (writer.current === current) begin.current?.();
  }

  return (
    <div className="pad">
      <p role="status" className={message ? "pad-note off" : "pad-note"}>
        {state === "failed" ? "Chưa tải được nét của chữ này. Kiểm tra mạng rồi tải lại trang."
          : state === "loading" ? "Đang tải nét chữ"
          : state === "showing" ? "Xem thứ tự nét"
          : message || `Nét ${Math.min(drawn + 1, total)}/${total}`}
      </p>
      <div className="pad-box" ref={box} lang="zh" role="img" aria-label="Ô viết chữ" />
      <button type="button" className="link-button" disabled={state !== "writing"} onClick={() => { void show(); }}>Xem cách viết</button>
    </div>
  );
}

/** Viết lần lượt từng chữ trong một từ. */
export function WordPad({ term, guide, onDone }: { term: string; guide: boolean; onDone: (hinted: number) => void }) {
  const chars = [...term];
  const [at, setAt] = useState(0);
  const [hinted, setHinted] = useState(0);
  return (
    <div className="word-pad">
      {chars.length > 1 && (
        <p className="pad-word" lang="zh" aria-label={`Chữ ${at + 1} trong ${chars.length}`}>
          {chars.map((char, i) => <span key={i} data-now={i === at || undefined}>{i < at || guide ? char : ""}</span>)}
        </p>
      )}
      <HanziPad key={at} char={chars[at]} guide={guide} onDone={(count) => {
        const sum = hinted + count;
        // Dừng một nhịp để nhìn chữ vừa viết xong.
        setTimeout(() => {
          if (at + 1 === chars.length) return onDone(sum);
          setHinted(sum);
          setAt(at + 1);
        }, 700);
      }} />
    </div>
  );
}

export const PadHelp = () => (
  <p className="muted">Đưa con trỏ vào ô, giữ <kbd>Shift</kbd> rồi lướt ngón tay trên trackpad để viết, nhấc phím là hết nét. Nhấn giữ rồi kéo cũng được.</p>
);
