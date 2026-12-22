import type { Metadata } from "next";
import { requireSession } from "@/lib/auth";
import { getBudgetStatus } from "@/lib/budget";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Cài đặt" };

const usd = (value: number) =>
  `${value.toLocaleString("vi-VN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`;

export default async function SettingsPage() {
  const { supabase, email } = await requireSession();
  const [settings, budget] = await Promise.all([
    supabase.from("settings").select("exam_date, hours_per_week").maybeSingle(),
    getBudgetStatus(supabase),
  ]);
  if (settings.error) throw new Error(`SettingsPage: ${settings.error.message}`);

  return (
    <>
      <h1>Cài đặt</h1>
      <div className="columns">
        <section className="section">
          <h2>Mục tiêu học</h2>
          <SettingsForm
            examDate={settings.data?.exam_date ?? ""}
            hours={Number(settings.data?.hours_per_week ?? 8.5)}
          />
        </section>
        <section className="section">
          <h2>Chi phí AI tháng này</h2>
          <p className="big">{usd(budget.spent)} / {usd(budget.cap)}</p>
          <meter
            min={0} max={budget.cap} low={budget.warn} high={budget.cap} optimum={0}
            value={Math.min(budget.spent, budget.cap)} aria-label="Chi phí AI tháng này"
          />
          <p className={budget.spent >= budget.warn ? "error" : "muted"}>
            {budget.spent >= budget.cap
              ? "Đã tới trần, phần AI tạm khóa tới đầu tháng sau."
              : budget.spent >= budget.warn
                ? "Sắp tới trần. Nên giảm bài nói ngắn trước."
                : `Web tự khóa phần AI khi tới ${usd(budget.cap)}.`}
          </p>
        </section>
        <section className="section">
          <h2>Dữ liệu của anh</h2>
          <p className="muted">Một file JSON có toàn bộ giờ học, cài đặt và chi phí. Nên tải mỗi tuần một lần.</p>
          <div>
            <a className="button quiet" href="/api/xuat-du-lieu" download>Tải toàn bộ dữ liệu</a>
          </div>
        </section>
      </div>
      <p className="muted">Đang đăng nhập bằng {email}</p>
    </>
  );
}
