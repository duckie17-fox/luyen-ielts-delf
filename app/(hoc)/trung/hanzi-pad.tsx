"use client";

import type HanziWriter from "hanzi-writer";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { brushSound, evenly, inkOf, paint, POINTS, settle, type Ink, type Timed } from "@/lib/brush";
import { fitStroke, looksDone, pathLength, toPad, type Point } from "@/lib/swipe";

const HINT_AFTER = 3; // sai ba lần ở một nét thì nét đó được tô lên

/** Màu của web nằm trong biến CSS sáng/tối; thư viện chỉ nhận mã màu nên phải đọc giá trị thật. */
function color(node: HTMLElement, name: string) {
  const probe = node.appendChild(document.createElement("i"));
  probe.style.color = `var(${name})`;
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}

const TINY = 12; // vuốt ngắn hơn ngần này điểm ảnh là tay chạm nhẹ, bỏ qua
const REST = 130; // ngừng ngần này mili giây mà đã ra dáng nét thì nhận luôn
const LIFTED = 420; // ngừng lâu hơn thì chắc chắn đã nhấc tay

const store = (name: string, fallback: string) => { try { return localStorage.getItem(name) ?? fallback; } catch { return fallback; } };
const keep = (name: string, value: string) => { try { localStorage.setItem(name, value); } catch { /* chế độ riêng tư: không nhớ được thì thôi */ } };
const listen = (change: () => void) => {
  document.addEventListener("pointerlockchange", change);
  window.addEventListener("cach-viet", change);
  return () => { document.removeEventListener("pointerlockchange", change); window.removeEventListener("cach-viet", change); };
};
/** Màn hình cảm ứng thì viết thẳng lên ô, không cần vuốt kiểu trackpad. */
const wantsSwipe = () => "requestPointerLock" in document.body && matchMedia("(pointer: fine)").matches && store("cach-viet", "vuot") === "vuot";
const isLocked = () => document.pointerLockElement === document.body;
const useSwipe = () => useSyncExternalStore(listen, wantsSwipe, () => true);
const useLocked = () => useSyncExternalStore(listen, isLocked, () => false);

/**
 * Giữ con trỏ lại để mỗi cú vuốt thành một nét. Gọi trong lúc xử lý một cú bấm; khóa trên body để không bị nhả khi đổi chữ.
 * Trình duyệt từ chối thì ô vẫn hiện lời nhắc bấm vào.
 */
export function startSwiping() {
  if (!wantsSwipe() || isLocked()) return;
  try { void Promise.resolve(document.body.requestPointerLock()).catch(() => {}); } catch { /* như trên */ }
}
export const stopSwiping = () => { if (isLocked()) document.exitPointerLock(); };

/**
 * Ô viết một chữ Hán. Mặc định mỗi cú vuốt trên trackpad là một nét. Tắt vuốt thì nhấn giữ rồi kéo, hoặc giữ Shift (hay phím cách) rồi lướt.
 * guide: hiện chữ mờ để viết theo. onDone báo số nét phải nhờ gợi ý.
 */
export function HanziPad({ char, guide, onDone }: { char: string; guide: boolean; onDone: (hinted: number) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const writer = useRef<HanziWriter | null>(null);
  const begin = useRef<(() => void) | null>(null);
  const paper = useRef<HTMLCanvasElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const written = useRef<Ink[][]>([]); // các nét tay đã được nhận của chữ này
  const redraw = useRef<(() => void) | null>(null);
  const verdict = useRef(false); // thư viện vừa nhận nét hay không
  const colors = useRef({ text: "", pale: "" });
  const strokes = useRef<number[][][]>([]);
  const nextStroke = useRef(-1); // -1: chưa tới lúc viết
  const swipe = useSwipe();
  const locked = useLocked();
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
        const text = color(node, "--text"), pale = color(node, "--track");
        colors.current = { text, pale };
        const size = node.clientWidth; // thư viện tính tọa độ theo kích thước này nên phải đúng cỡ đang hiện
        const made = Writer.create(node, char, {
          width: size, height: size, padding: size / 16, showCharacter: false, showOutline: guide,
          // Khi vuốt, nét tay nằm trên còn chữ mẫu chỉ hiện mờ bên dưới để so.
          strokeColor: swipe ? pale : text, drawingColor: swipe ? "rgba(0,0,0,0)" : color(node, "--ink"), outlineColor: pale,
          highlightColor: color(node, "--s2"), drawingWidth: 14, delayBetweenStrokes: 250,
          charDataLoader: () => data,
        });
        writer.current = made;
        setTotal(data.strokes.length);
        strokes.current = data.medians;
        const aim = (stroke: number) => { nextStroke.current = stroke; };
        begin.current = () => {
          let hinted = 0;
          setDrawn(0);
          setState("writing");
          written.current = [];
          aim(0);
          redraw.current?.();
          void made.quiz({
            leniency: 1.3, showHintAfterMisses: HINT_AFTER,
            onCorrectStroke: ({ strokeNum }) => { verdict.current = true; setDrawn(strokeNum + 1); aim(strokeNum + 1); setMessage(""); },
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
      nextStroke.current = -1;
      node.replaceChildren();
    };
  }, [char, guide, swipe]);

  // Mỗi cú vuốt là một nét: ngón tay ngừng thì coi như nhấc bút. Đầu bút luôn chờ sẵn ở đầu nét kế tiếp.
  useEffect(() => {
    if (!locked) return;
    const node = box.current!, canvas = paper.current!, nib = tip.current!;
    const pen = canvas.getContext("2d")!;
    const size = node.clientWidth, dots = devicePixelRatio || 1;
    canvas.width = canvas.height = Math.round(size * dots);
    const sound = store("tieng-but", "co") === "co" ? brushSound() : null;
    let path: Timed[] = [];
    let live: Ink[] = [];
    let timer = 0, frame = 0, first = true;
    let fading: { ink: Ink[]; from: number } | null = null; // nét sai tan dần
    let landing: { ink: Ink[]; to: Ink[]; from: number } | null = null; // nét đúng trượt về chỗ của nó
    let gain = Number(store("do-nhay", "0.6")) || 0.6; // tự chỉnh dần theo tay người viết

    const target = () => (strokes.current[nextStroke.current] ? toPad(strokes.current[nextStroke.current], size) : null);
    const showTip = (p: Point | null, width: number, down: boolean) => {
      nib.hidden = !p;
      if (!p) return;
      nib.dataset.down = String(down);
      nib.style.transform = `translate(${p.x}px, ${p.y}px)`;
      nib.style.setProperty("--w", `${width.toFixed(1)}px`);
    };
    const drawWritten = () => {
      pen.setTransform(dots, 0, 0, dots, 0, 0);
      pen.clearRect(0, 0, size, size);
      pen.fillStyle = colors.current.text;
      for (const ink of written.current) paint(pen, ink);
    };
    const draw = () => {
      frame = 0;
      const now = performance.now();
      drawWritten();
      if (landing) {
        const t = Math.min(1, (now - landing.from) / 140), { ink, to } = landing;
        paint(pen, ink.map((p, k) => ({ x: p.x + (to[k].x - p.x) * t, y: p.y + (to[k].y - p.y) * t, w: p.w + (to[k].w - p.w) * t })));
        if (t === 1) { written.current.push(to); landing = null; }
      }
      if (fading) {
        pen.globalAlpha = Math.max(0, 1 - (now - fading.from) / 320);
        paint(pen, fading.ink);
        if (pen.globalAlpha === 0) fading = null;
        pen.globalAlpha = 1;
      }
      paint(pen, live);
      const last = live.at(-1);
      showTip(last ?? target()?.[0] ?? null, last?.w ?? size * 0.05, Boolean(last));
      if (landing || fading) plan();
    };
    const plan = () => { frame ||= requestAnimationFrame(draw); };
    redraw.current = () => { landing = null; plan(); };
    plan();

    const reset = () => { path = []; live = []; sound?.move(0); plan(); };
    const finish = () => {
      const median = target(), svg = node.querySelector("svg");
      if (!median || !svg || pathLength(path) < TINY) return reset();
      if (looksDone(path, median)) {
        gain = Math.min(2.5, Math.max(0.15, gain * 0.8 + (pathLength(median) / pathLength(path)) * 0.2));
        keep("do-nhay", gain.toFixed(3));
      }
      const { left, top } = node.getBoundingClientRect();
      const send = (type: string, p: Point) => svg.dispatchEvent(new MouseEvent(type, { clientX: left + node.clientLeft + p.x, clientY: top + node.clientTop + p.y, bubbles: true }));
      const points = fitStroke(path, median), ink = live;
      reset();
      verdict.current = false;
      send("mousedown", points[0]);
      for (const point of points.slice(1)) send("mousemove", point);
      document.dispatchEvent(new MouseEvent("mouseup")); // thư viện chấm ngay trong lệnh này
      if (verdict.current) {
        if (landing) written.current.push(landing.to);
        landing = { ink: evenly(ink, POINTS), to: settle(ink, median), from: performance.now() };
      } else fading = { ink, from: performance.now() };
      plan();
    };
    const rest = () => {
      const median = target();
      sound?.move(0);
      if (median && pathLength(path) >= TINY && looksDone(path, median)) finish();
      else timer = window.setTimeout(finish, LIFTED - REST);
    };
    const move = (event: MouseEvent) => {
      // Bỏ sự kiện do finish gửi cho thư viện, và sự kiện không có chuyển động: nếu tính thì nét không bao giờ hết.
      if (!event.isTrusted || (event.movementX === 0 && event.movementY === 0)) return;
      // Ngay sau khi khóa con trỏ, trình duyệt có thể báo dồn quãng đường cũ thành một bước nhảy.
      const jump = first && Math.hypot(event.movementX, event.movementY) > 60;
      first = false;
      if (jump) return;
      const median = target();
      if (!median) return reset();
      const last = path.at(-1) ?? { x: 0, y: 0, t: event.timeStamp - 16 };
      if (path.length === 0) path.push(last);
      path.push({ x: last.x + event.movementX, y: last.y + event.movementY, t: event.timeStamp });
      live = inkOf(path, size, gain).map((p) => ({ x: median[0].x + p.x * gain, y: median[0].y + p.y * gain, w: p.w }));
      sound?.move(Math.min(1, (Math.hypot(event.movementX, event.movementY) * gain) / Math.max(4, event.timeStamp - last.t) / (size / 400)));
      plan();
      clearTimeout(timer);
      timer = window.setTimeout(rest, REST);
    };
    document.addEventListener("mousemove", move);
    return () => {
      document.removeEventListener("mousemove", move);
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      if (landing) written.current.push(landing.to);
      drawWritten();
      redraw.current = drawWritten; // thả con trỏ rồi vẫn phải xóa được mực, như khi bấm Xem cách viết
      nib.hidden = true;
      sound?.stop();
    };
  }, [locked]);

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
    nextStroke.current = -1;
    written.current = [];
    redraw.current?.();
    setMessage("");
    setState("showing");
    // Thư viện giữ màu bộ thủ riêng, phải đổi cả hai thì mọi nét mới cùng màu.
    const recolor = async (value: string) => {
      await current.updateColor("strokeColor", value, { duration: 0 });
      await current.updateColor("radicalColor", value, { duration: 0 });
    };
    await recolor(colors.current.text);
    await current.animateCharacter();
    if (writer.current !== current) return;
    await current.hideCharacter();
    if (swipe) await recolor(colors.current.pale);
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
      <div className="pad-area" data-swipe={locked || undefined}>
        <div className="pad-box" ref={box} lang="zh" role="img" aria-label="Ô viết chữ" />
        <canvas className="pad-ink" ref={paper} aria-hidden />
        <div className="pad-tip" ref={tip} hidden aria-hidden />
        {swipe && !locked && state !== "failed" && (
          <button type="button" className="pad-start" onClick={startSwiping}><span>Bấm một lần để bắt đầu vuốt</span></button>
        )}
      </div>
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
        }, 900);
      }} />
    </div>
  );
}

/** Lời chỉ cách viết và nút đổi giữa vuốt và kéo. */
export function PadHelp() {
  const swipe = useSwipe();
  const sound = useSyncExternalStore(listen, () => store("tieng-but", "co") === "co", () => true);
  return (
    <div className="section">
      {swipe
        ? <p className="muted">Mỗi cú vuốt trên trackpad là một nét: vuốt, nhấc tay, vuốt nét tiếp theo. Không cần nhấn. Đi chậm thì mực đậm, lướt nhanh thì thanh, hất tay ở cuối thì đuôi nhọn. Bấm <kbd>Esc</kbd> để hiện lại con trỏ.</p>
        : <p className="muted">Đưa con trỏ tới đầu nét rồi nhấn giữ và kéo, hoặc giữ <kbd>Shift</kbd> rồi lướt ngón tay.</p>}
      <label className="check"><input type="checkbox" checked={swipe} onChange={(event) => {
        keep("cach-viet", event.target.checked ? "vuot" : "keo");
        window.dispatchEvent(new Event("cach-viet"));
      }} /> Viết bằng cách vuốt trackpad</label>
      {swipe && (
        <label className="check"><input type="checkbox" checked={sound} onChange={(event) => {
          keep("tieng-but", event.target.checked ? "co" : "khong");
          window.dispatchEvent(new Event("cach-viet"));
        }} /> Tiếng bút quẹt giấy</label>
      )}
    </div>
  );
}
