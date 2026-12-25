"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { checkDictation, type Sentence } from "@/lib/dictation";
import { AccentInput } from "../accent-input";
import { Steps } from "../steps";
import { finishDictation } from "./actions";

const now = () => Date.now(); // chỉ gọi trong thao tác bấm nút

export function Dictation({ test, part, set, lang, src, sentences, next, list }: {
  test: string; part: number; set: number; lang: "en" | "fr"; src: string; sentences: Sentence[]; next: string | null; list: string;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState<ReturnType<typeof checkDictation> | null>(null);
  const [scores, setScores] = useState<{ right: number; total: number; missed: string[] }[]>([]);
  const [problem, setProblem] = useState("");
  const [slow, setSlow] = useState(false);
  const [saved, setSaved] = useState<{ error?: string } | null>(null);
  const startedAt = useRef(0);
  const minutes = useRef(0);
  const until = useRef(0);
  const sentence = sentences[index];

  useEffect(() => {
    const player = audio.current!;
    let frame = 0;
    // timeupdate chỉ báo bốn lần mỗi giây nên dễ lọt sang câu sau.
    const watch = () => {
      if (player.currentTime >= until.current) player.pause();
      else frame = requestAnimationFrame(watch);
    };
    const onPlay = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(watch); };
    player.addEventListener("playing", onPlay);
    return () => { player.removeEventListener("playing", onPlay); cancelAnimationFrame(frame); };
  }, []);

  function play(which = sentence, rate = slow ? 0.75 : 1) {
    const player = audio.current!;
    if (!startedAt.current) startedAt.current = now();
    setProblem("");
    until.current = which.end + 0.12;
    player.currentTime = Math.max(0, which.at - 0.1);
    player.playbackRate = rate;
    player.play().catch((error: DOMException) => {
      if (error.name !== "AbortError") setProblem("Chưa phát được băng. Kiểm tra mạng rồi bấm nghe lại.");
    });
  }
  function check() {
    const result = checkDictation(sentence.text, answer, lang);
    setChecked(result);
    setScores([...scores, {
      right: result.right, total: result.words.length, missed: result.words.filter((word) => !word.ok).map((word) => word.word),
    }]);
  }
  async function save() {
    setSaved(null);
    setSaved(await finishDictation(test, part, set, minutes.current).catch(() => ({ error: "Mất kết nối, lượt này chưa lưu." })));
  }
  function forward() {
    setAnswer("");
    setChecked(null);
    setIndex(index + 1);
    if (sentences[index + 1]) return play(sentences[index + 1]);
    minutes.current = (now() - startedAt.current) / 60_000;
    void save();
  }

  const sum = (key: "right" | "total") => scores.reduce((total, score) => total + score[key], 0);
  return (
    <section className="section stage">
      <audio ref={audio} src={src} preload="auto" />
      {!sentence ? (
        <>
          <p className="big">Nghe đúng {sum("right")}/{sum("total")} từ</p>
          {scores.some((score) => score.missed.length > 0) && (
            <div className="section">
              <h2>Từ nghe hụt</h2>
              <p lang={lang}>{[...new Set(scores.flatMap((score) => score.missed.map((word) => word.toLowerCase())))].join(", ")}</p>
              <p className="muted">Từ ngắn như mạo từ, giới từ, đuôi -s hay -ed thường bị nuốt khi nói nhanh. Nghe lại câu đó vài lần rồi đọc theo.</p>
            </div>
          )}
          <p role="status" className={saved?.error ? "error" : "muted"}>{saved === null ? "Đang lưu…" : saved.error ?? "Đã lưu lượt này."}</p>
          <div className="toolbar">
            {saved?.error && <button className="button" onClick={() => void save()}>Lưu lại</button>}
            {next && <Link className="button" href={next}>Lượt tiếp</Link>}
            <Link className="button quiet" href={list}>Chọn bài khác</Link>
          </div>
        </>
      ) : (
        <>
          <Steps at={index} of={sentences.length} />
          <div className="toolbar">
            <button type="button" className={scores.length === 0 && !answer ? "button" : "button quiet"} onClick={() => play()}>▶ Nghe câu này</button>
            <label className="choice fit">
              <input type="checkbox" checked={slow} onChange={(event) => setSlow(event.target.checked)} />
              <span>Chậm lại</span>
            </label>
          </div>
          <form key={index} className="form" onSubmit={(event) => {
            event.preventDefault();
            if (!checked && answer.trim()) check();
          }}>
            <AccentInput long label="Gõ lại câu vừa nghe" value={answer} onChange={setAnswer} lang={lang} readOnly={checked !== null} />
            <p className="muted">
              Không cần dấu câu, không phân biệt hoa thường.
              {/\d/.test(sentence.text) && " Câu này có số, viết bằng chữ số."}
              {sentence.names.length > 0 && <> Tên riêng: <span lang={lang}>{sentence.names.join(", ")}</span>.</>}
            </p>
            {!checked && (
              <div className="toolbar">
                <button className="button" disabled={!answer.trim()}>Kiểm tra</button>
                <button type="button" className="link-button" onClick={check}>Chịu, xem đáp án</button>
              </div>
            )}
          </form>
          <div role="status" className="section">
            {checked && (
              <>
                <div className={checked.right === checked.words.length ? "answer" : "answer off"}>
                  <p>{checked.right === checked.words.length ? "Đúng cả câu" : `Đúng ${checked.right}/${checked.words.length} từ`}</p>
                  <p className="heard" lang={lang}>
                    {checked.words.map(({ word, ok, given }, i) => (
                      <span key={i}>{ok ? word : <strong className="wrong">{word}</strong>}{given && <span className="muted"> ({given})</span>} </span>
                    ))}
                  </p>
                  {checked.extra.length > 0 && <p className="muted">Gõ thừa: <span lang={lang}>{checked.extra.join(", ")}</span></p>}
                </div>
                <div className="toolbar">
                  <button className="button" autoFocus onClick={forward}>{index + 1 < sentences.length ? "Câu tiếp" : "Kết thúc"}</button>
                  <button type="button" className="link-button" onClick={() => play()}>Nghe lại câu này</button>
                </div>
              </>
            )}
          </div>
          {problem && <p className="error" role="alert">{problem}</p>}
        </>
      )}
    </section>
  );
}
