"use client";

import { useActionState } from "react";
import { saveSettings } from "../actions";

export function SettingsForm({ examDate, registrationDue, hours }: {
  examDate: string; registrationDue: string; hours: number;
}) {
  const [state, action, pending] = useActionState(saveSettings, {});
  return (
    <form action={action} className="form">
      <label>
        Ngày thi IELTS dự kiến
        <input name="exam_date" type="date" defaultValue={examDate} />
      </label>
      <label>
        Hạn đăng ký kỳ thi gần nhất, IELTS hoặc DELF
        <input name="registration_due" type="date" defaultValue={registrationDue} />
      </label>
      <label>
        Số giờ học mỗi tuần
        <input name="hours_per_week" type="number" min={0.5} max={60} step={0.5} defaultValue={hours} required />
      </label>
      <button className="button" disabled={pending}>{pending ? "Đang lưu…" : "Lưu cài đặt"}</button>
      <p role="status" className={state.error ? "error" : "muted"}>{state.error ?? state.saved}</p>
    </form>
  );
}
