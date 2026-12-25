"use client";

import { useState } from "react";
import { CRITERIA, SPEAKING_CRITERIA, turnsOf, type SelfBands, type SpeakingSet } from "@/lib/speaking";
import { saveSpeaking } from "../actions";
import { Interview } from "../interview";
import { Recordings } from "../recordings";

const PLANS = [
  { label: "Cả bài", hint: "11 đến 14 phút, như thi thật", parts: [1, 2, 3] },
  { label: "Part 1", hint: "Câu hỏi ngắn về bản thân, 4 phút", parts: [1] },
  { label: "Part 2", hint: "Chuẩn bị 1 phút, nói 2 phút", parts: [2] },
  { label: "Part 3", hint: "Bàn luận, 5 phút", parts: [3] },
];

export function Practice({ set }: { set: SpeakingSet }) {
  const [done, setDone] = useState<{ parts: number[]; minutes: number } | null>(null);
  const [version, setVersion] = useState(0);
  const { part2, part3 } = set;
  return (
    <>
      {done ? <SelfCheck set={set.id} {...done} onAgain={() => setDone(null)} /> : (
        <section className="section stage">
          <h2>Luyện với giám khảo</h2>
          <Interview set={set.id} lang="en" card={{ title: part2.card, points: part2.points }}
            plans={PLANS.map(({ parts, ...plan }) => ({ ...plan, turns: turnsOf(set, parts) }))}
            onDone={(plan, minutes, recorded) => {
              setDone({ parts: PLANS[plan].parts, minutes });
              if (recorded) setVersion((v) => v + 1);
            }} />
        </section>
      )}
      <section className="section sheet">
        <h2>Bản ghi của anh</h2>
        <Recordings set={set.id} version={version} />
      </section>
      <details className="section-details">
        <summary>Gợi ý ý, cụm từ và bài mẫu Part 2</summary>
        <div className="columns">
          <div className="section">
            <h3>Hướng triển khai</h3>
            <ul>{part2.ideas.map((idea) => <li key={idea}>{idea}</li>)}</ul>
            <h3>Cụm dùng được</h3>
            <ul>{part2.phrases.map(({ text, meaning }) => <li key={text}><strong lang="en">{text}</strong>: {meaning}</li>)}</ul>
          </div>
          <div className="section">
            <h3>Bài mẫu, khoảng 2 phút</h3>
            <p className="sample" lang="en">{part2.sample}</p>
          </div>
        </div>
      </details>
      <details className="section-details">
        <summary>Câu hỏi Part 3 và cách trả lời</summary>
        <ol>{part3.questions.map((question) => <li key={question} lang="en">{question}</li>)}</ol>
        <ul>{part3.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
      </details>
    </>
  );
}

function SelfCheck({ set, parts, minutes, onAgain }: { set: string; parts: number[]; minutes: number; onAgain: () => void }) {
  const [bands, setBands] = useState<Partial<SelfBands>>({});
  const [note, setNote] = useState("");
  const [state, setState] = useState<{ error?: string; saved?: string }>({});
  const [saving, setSaving] = useState(false);
  return (
    <section className="section stage">
      <h2>Tự chấm</h2>
      <p>Nghe lại bản ghi bên dưới trước, rồi chọn mức gần nhất. Muốn có người nghe hộ thì mở bản ghi, bấm “Nhờ Gemini nghe và sửa”.</p>
      <form className="form" onSubmit={async (event) => {
        event.preventDefault();
        setSaving(true);
        setState(await saveSpeaking(set, parts, bands as SelfBands, note, minutes).catch(() => ({ error: "Mất kết nối, chưa lưu được." })));
        setSaving(false);
      }}>
        {CRITERIA.map((key) => {
          const { title, ask, levels } = SPEAKING_CRITERIA[key];
          return (
            <fieldset className="choices" key={key}>
              <legend>{title}</legend>
              <p className="muted">{ask}</p>
              {Object.entries(levels).map(([band, text]) => (
                <label className="choice" key={band}>
                  <input type="radio" name={key} required checked={bands[key] === Number(band)} onChange={() => setBands({ ...bands, [key]: Number(band) })} />
                  <span>{text} <span className="muted">Khoảng band {band}</span></span>
                </label>
              ))}
            </fieldset>
          );
        })}
        <label>Lần sau sửa gì (không bắt buộc)<textarea rows={2} maxLength={1000} value={note} onChange={(event) => setNote(event.target.value)} /></label>
        <div className="toolbar">
          {!state.saved && <button className="button" disabled={saving}>{saving ? "Đang lưu…" : "Lưu điểm tự chấm"}</button>}
          <button type="button" className={state.saved ? "button quiet" : "link-button"} onClick={onAgain}>Luyện lại bộ này</button>
        </div>
        <p role="status" className={state.error ? "error" : "muted"}>{state.error ?? state.saved}</p>
      </form>
    </section>
  );
}
