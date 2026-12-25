"use client";

import { useEffect, useRef, useState } from "react";
import { saveRecording, type Clip } from "@/lib/recordings";
import type { Turn } from "@/lib/speaking";
import { mmss } from "../clip-player";
import { Steps } from "../steps";
import { useRecorder } from "../use-recorder";
import { useSpeech, type SpeechLang } from "../use-speech";

type Step = "ready" | "asking" | "preparing" | "answering" | "saving";
const now = () => Date.now(); // chỉ gọi trong thao tác bấm nút, không gọi khi dựng trang
type Plan = { label: string; hint: string; turns: Turn[] };

/** Giám khảo hỏi bằng giọng đọc, người học trả lời từng câu, mỗi câu ghi thành một đoạn. */
export function Interview({ set, lang, plans, card, onDone }: {
  set: string; lang: SpeechLang; plans: Plan[];
  /** Thẻ đề hiện trong lúc chuẩn bị và nói phần có thẻ. */
  card?: { title: string; points: string[] };
  onDone: (plan: number, minutes: number, recorded: boolean) => void;
}) {
  const [plan, setPlan] = useState(0);
  const [step, setStep] = useState<Step>("ready");
  const [index, setIndex] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [record, setRecord] = useState(true);
  const [notes, setNotes] = useState("");
  const [shown, setShown] = useState(false);
  const [error, setError] = useState("");
  const clips = useRef<Clip[]>([]);
  const startedAt = useRef(0);
  const { say, stop, problem: speechProblem } = useSpeech();
  const mic = useRecorder();
  const turns = plans[plan].turns;
  const turn = turns[index];

  async function ask(next: number, list = turns) {
    setIndex(next);
    setShown(false);
    setStep("asking");
    const { intro, question, prepare } = list[next];
    if (intro && !(await say(intro, lang))) return;
    if (!(await say(question, lang))) return;
    if (prepare) {
      setSeconds(0);
      setStep("preparing");
    } else answer();
  }
  function answer() {
    setSeconds(0);
    mic.start();
    setStep("answering");
  }
  async function begin(which: number, recording: boolean) {
    setPlan(which);
    if (recording && !(await mic.openMic())) return;
    clips.current = [];
    startedAt.current = now();
    void ask(0, plans[which].turns);
  }
  async function next() {
    setStep("saving"); // khóa nút, tránh bấm hai lần
    const clip = await mic.finish();
    if (clip) clips.current.push({ question: turn.question, ...clip });
    if (index + 1 < turns.length) return void ask(index + 1);
    await end();
  }
  async function end() {
    stop();
    setStep("saving");
    mic.close();
    const recorded = clips.current.length > 0;
    if (recorded) {
      const at = new Date().toISOString();
      try {
        void navigator.storage?.persist?.();
        await saveRecording({ id: `${set}:${at}`, set, at, title: plans[plan].label, clips: clips.current });
      } catch {
        setError("Trình duyệt không lưu được bản ghi, có thể do hết chỗ. Xóa bớt bản ghi cũ rồi thử lại.");
        setStep("ready");
        return;
      }
    }
    onDone(plan, (now() - startedAt.current) / 60_000, recorded);
    setStep("ready");
  }

  // Đồng hồ của lượt đang chạy: hết giờ chuẩn bị thì chuyển sang nói, hết giờ nói Part 2 thì dừng.
  const limit = step === "preparing" ? turn.prepare! : step === "answering" && turn.hard ? turn.talk : Infinity;
  const onLimit = useRef(() => {});
  useEffect(() => { onLimit.current = step === "preparing" ? answer : () => void next(); });
  useEffect(() => {
    if (step !== "preparing" && step !== "answering") return;
    const from = Date.now();
    const timer = setInterval(() => {
      const passed = Math.floor((Date.now() - from) / 1000);
      setSeconds(passed);
      if (passed >= limit) {
        clearInterval(timer);
        onLimit.current();
      }
    }, 250);
    return () => clearInterval(timer);
  }, [step, index, limit]);

  if (step === "ready") {
    return (
      <div className="section">
        <ul className="rows">
          {plans.map(({ label, hint }, i) => (
            <li key={label}>
              <div>{label}<div className="muted">{hint}</div></div>
              <div className="toolbar">
                <button className={i === 0 ? "button" : "button quiet"} onClick={() => void begin(i, record)}>Bắt đầu</button>
              </div>
            </li>
          ))}
        </ul>
        <label className="choice fit">
          <input type="checkbox" checked={record} onChange={(event) => setRecord(event.target.checked)} />
          <span>Ghi âm để nghe lại<span className="muted">. Bản ghi chỉ nằm trong trình duyệt này.</span></span>
        </label>
        {(mic.problem || error) && <p className="error" role="alert">{mic.problem || error}</p>}
      </div>
    );
  }

  const cardTurn = card && (turn.prepare || turn.hard);
  const late = step === "answering" && !turn.hard && seconds > turn.talk * 1.6;
  return (
    <div className="section interview">
      <Steps at={index} of={turns.length} />
      {cardTurn && step !== "asking" ? (
        <div className="cue-card" lang={lang}>
          <p><strong>{card.title}</strong></p>
          <ul>{card.points.map((point) => <li key={point}>{point}</li>)}</ul>
        </div>
      ) : shown ? <p className="big" lang={lang}>{turn.question}</p>
        : <p><button className="link-button" onClick={() => setShown(true)}>Hiện câu hỏi</button></p>}
      <p className="status" role="status">
        {step === "asking" ? "Giám khảo đang hỏi" : step === "preparing" ? "Chuẩn bị, ghi vài từ khóa" : step === "answering" ? "Đang nói" : "Đang lưu câu này"}
      </p>
      {(step === "preparing" || step === "answering") && (
        <p className="big timer" role="timer">
          {mmss(limit === Infinity ? seconds : Math.max(0, limit - seconds))}
          <span className="muted"> {step === "preparing" ? "còn lại" : turn.hard ? "còn lại, tối thiểu nên nói 1 phút 30" : `nên nói khoảng ${turn.talk} giây`}</span>
        </p>
      )}
      {late && <p className="muted">Đã khá dài, nên chốt ý.</p>}
      {cardTurn && step !== "asking" && (
        <label>Ghi chú nháp<textarea rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
      )}
      {speechProblem && <p className="error">{speechProblem} <span lang={lang}>{turn.question}</span></p>}
      <div className="toolbar">
        {step === "preparing" && <button className="button" onClick={answer}>Nói luôn</button>}
        {step === "answering" && <button className="button" onClick={() => void next()}>{index + 1 < turns.length ? "Câu tiếp" : "Xong"}</button>}
        {step === "answering" && <button className="link-button" onClick={() => void say(turn.question, lang)}>Nghe lại câu hỏi</button>}
        {step !== "saving" && (
          <button className="link-button" onClick={() => { void mic.finish().then((clip) => { if (clip && step === "answering") clips.current.push({ question: turn.question, ...clip }); return end(); }); }}>
            Dừng ở đây
          </button>
        )}
      </div>
    </div>
  );
}
