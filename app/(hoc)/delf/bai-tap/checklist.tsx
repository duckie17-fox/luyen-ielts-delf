"use client";

import Link from "next/link";
import { useState } from "react";
import type { SelfPart } from "@/lib/delf";
import { saveDelf } from "../actions";

/** Bảng kiểm từng bài. Số ô đạt quy ra điểm ước lượng của cả phần. */
export function Checklist({ level, part, titles, lists, texts, minutes, onSaved }: {
  level: string; part: SelfPart; titles: string[]; lists: string[][]; texts: string[]; minutes: () => number; onSaved?: () => void;
}) {
  const [ticked, setTicked] = useState(() => lists.map((list) => list.map(() => false)));
  const [state, setState] = useState<{ error?: string; saved?: string }>({});
  const [saving, setSaving] = useState(false);
  return (
    <form className="form" onSubmit={async (event) => {
      event.preventDefault();
      setSaving(true);
      const result = await saveDelf(level, part, ticked, texts, minutes()).catch(() => ({ error: "Mất kết nối, chưa lưu được." }));
      setState(result);
      setSaving(false);
      if (!("error" in result && result.error)) onSaved?.();
    }}>
      {lists.map((list, i) => (
        <fieldset className="choices" key={titles[i]}>
          <legend lang="fr">{titles[i]}</legend>
          {list.map((text, j) => (
            <label className="choice" key={text}>
              <input type="checkbox" checked={ticked[i][j]} disabled={!!state.saved}
                onChange={(event) => setTicked(ticked.map((row, a) => (a === i ? row.map((v, b) => (b === j ? event.target.checked : v)) : row)))} />
              <span>{text}</span>
            </label>
          ))}
        </fieldset>
      ))}
      {!state.saved && <button className="button" disabled={saving}>{saving ? "Đang lưu…" : "Lưu kết quả tự chấm"}</button>}
      <p role="status" className={state.error ? "error" : "muted"}>
        {state.error ?? state.saved ?? "Chỉ tick điều đã thật sự làm được. Điểm là ước lượng, giám khảo chấm kỹ hơn."}
      </p>
      {state.saved && <p><Link href={`/delf?cap=${level}`}>Về trang Tiếng Pháp {level}</Link></p>}
    </form>
  );
}
