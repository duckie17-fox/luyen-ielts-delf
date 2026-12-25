"use client";

import { useEffect, useState } from "react";

/** Mặc định chỉ hiện câu sai. Bấm số của một câu đúng thì hiện lại tất cả rồi nhảy tới câu đó. */
export function MissedOnly({ right }: { right: number }) {
  const [all, setAll] = useState(false);
  useEffect(() => {
    const open = () => {
      const target = document.querySelector<HTMLElement>(`[id="${decodeURIComponent(location.hash.slice(1))}"]`);
      if (!target?.closest(".card.ok, .review")) return;
      if (target.offsetParent === null) setAll(true);
      requestAnimationFrame(() => {
        // Bấm một câu thì bài đọc bên cạnh cũng cuộn tới chỗ dẫn chứng của câu đó.
        const proof = document.getElementById(target.id.replace("cau-", "dan-chung-"));
        const passage = proof?.closest(".passage");
        if (proof && passage) passage.scrollTop += proof.getBoundingClientRect().top - passage.getBoundingClientRect().top - passage.clientHeight / 3;
        target.scrollIntoView({ block: target.closest(".passage") ? "center" : "start" });
      });
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);
  if (right === 0) return null;
  return (
    <label className="choice missed-only">
      <input type="checkbox" checked={!all} onChange={(event) => setAll(!event.target.checked)} />
      <span>Chỉ hiện câu sai, ẩn {right} câu đúng</span>
    </label>
  );
}
