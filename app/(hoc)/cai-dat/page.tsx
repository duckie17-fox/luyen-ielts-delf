import type { Metadata } from "next";
import { requireSession } from "@/lib/auth";
import { getBudgetStatus } from "@/lib/budget";
import { dayInVietnam } from "@/lib/dates";
import { Bar } from "../bar";
import { Head } from "../head";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = { title: "Cài đặt" };

const usd = (value: number) =>
  `${value.toLocaleString("vi-VN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`;

export default async function SettingsPage() {
  const { supabase, email } = await requireSession();
  const [settings, budget] = await Promise.all([
    supabase.from("settings").select("exam_date, registration_due, hours_per_week, exported_at").maybeSingle(),
    getBudgetStatus(supabase),
  ]);
  if (settings.error) throw new Error(`SettingsPage: ${settings.error.message}`);

  return (
    <>
      <Head title="Cài đặt" lead={`Đang đăng nhập bằng ${email}`} />
      <div className="columns">
        <section className="section sheet">
          <h2>Mục tiêu học</h2>
          <SettingsForm
            examDate={settings.data?.exam_date ?? ""}
            registrationDue={settings.data?.registration_due ?? ""}
            hours={Number(settings.data?.hours_per_week ?? 8.5)}
          />
        </section>
        <section className="section sheet">
          <h2>Chi phí AI tháng này</h2>
          <p className="big">{usd(budget.spent)} / {usd(budget.cap)}</p>
          <Bar
            value={budget.spent} max={budget.cap} alert={budget.spent >= budget.warn}
            label="Chi phí AI tháng này"
          />
          <p className={budget.spent >= budget.warn ? "error" : "muted"}>
            {budget.spent >= budget.cap
              ? "Đã tới trần, phần AI tạm khóa tới đầu tháng sau."
              : budget.spent >= budget.warn
                ? "Sắp tới trần. Nên giảm bài nói ngắn trước."
                : `Web tự khóa phần AI khi tới ${usd(budget.cap)}.`}
          </p>
        </section>
        <section className="section sheet">
          <h2>Dữ liệu của anh</h2>
          <p className="muted">Một file JSON có toàn bộ bài viết, sổ lỗi, kết quả luyện tập, giờ học, cài đặt và chi phí. Ghi âm phần Nói không có trong đó vì chỉ nằm trên máy của anh. Nên tải mỗi tuần một lần.
            {settings.data?.exported_at ? ` Lần gần nhất: ${dayInVietnam(settings.data.exported_at)}.` : " Anh chưa tải lần nào."}
          </p>
          <div>
            <a className="button quiet" href="/api/xuat-du-lieu" download>Tải toàn bộ dữ liệu</a>
          </div>
        </section>
      </div>
    </>
  );
}
