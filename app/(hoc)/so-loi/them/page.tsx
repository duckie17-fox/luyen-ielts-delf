import type { Metadata } from "next";
import { requireSession } from "@/lib/auth";
import { Head } from "../../head";
import { LangSwitch } from "../../lang-switch";
import { HandForm, ReplyForm } from "./forms";

export const metadata: Metadata = { title: "Thêm lỗi" };

export default async function AddErrorPage({ searchParams }: { searchParams: Promise<{ tieng?: string }> }) {
  await requireSession();
  const lang = (await searchParams).tieng === "fr" ? "fr" : "en";
  return (
    <>
      <Head title="Thêm lỗi" back={{ href: "/so-loi", label: "Sổ lỗi" }}
        lead="Lỗi giáo viên, Gemini hay Claude chỉ ra ngoài web. Thêm vào đây thì được ôn lại theo lịch như các lỗi khác.">
        <LangSwitch lang={lang} href="/so-loi/them" />
      </Head>
      <div className="columns">
        <section className="section sheet">
          <h2>Dán câu trả lời của Gemini hoặc Claude</h2>
          <ReplyForm key={lang} lang={lang} />
        </section>
        <section className="section sheet">
          <h2>Tự gõ một lỗi</h2>
          <HandForm key={lang} lang={lang} />
        </section>
      </div>
    </>
  );
}
