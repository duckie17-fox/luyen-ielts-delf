import Link from "next/link";
import { findTopic, topicFor } from "@/lib/grammar/topics";
import { categoryName, SEVERITIES, type ErrorDetail } from "@/lib/writing/feedback";

export type ErrorView = {
  quote: string; fix: string; category: string; severity: keyof typeof SEVERITIES;
  /** Lỗi từ bài ngữ pháp chỉ có why; lỗi từ bài viết có đủ. */
  detail: Pick<ErrorDetail, "why"> & Partial<ErrorDetail>;
  lang?: string; sentence?: string; source?: string | null;
};

/** Lỗi từ bài ngữ pháp mang tên chủ điểm. */
export const errorName = (category: string) => findTopic(category)?.title ?? categoryName(category);

/** Phần giải thích, dùng chung cho trang kết quả, sổ lỗi và lúc ôn. */
export function ErrorExplanation({ detail, category, lang = "en" }: Pick<ErrorView, "detail" | "category" | "lang">) {
  // Loại lỗi chung chỉ dẫn tới bài ngữ pháp tiếng Anh; lỗi tiếng Pháp chỉ có bài khi category là chủ điểm.
  const topic = lang === "fr" ? findTopic(category) : topicFor(category);
  return (
    <dl className="explain">
      {detail.why && <div><dt>Vì sao sai</dt><dd>{detail.why}</dd></div>}
      {detail.usage && <div><dt>Cách dùng</dt><dd>{detail.usage}</dd></div>}
      {detail.examples && detail.examples.length > 0 && (
        <div>
          <dt>Ví dụ</dt>
          <dd lang={lang}>{detail.examples.map((example) => <p key={example}>{example}</p>)}</dd>
        </div>
      )}
      {detail.confusable && <div><dt>Dễ nhầm với</dt><dd>{detail.confusable}</dd></div>}
      {detail.from_vietnamese && <div><dt>Do tiếng Việt</dt><dd>{detail.from_vietnamese}</dd></div>}
      {detail.practice && (
        <div>
          <dt>Tập ngay</dt>
          <dd>
            <p lang={lang}>{detail.practice.question}</p>
            <details><summary>Đáp án</summary><p lang={lang}>{detail.practice.answer}</p></details>
          </dd>
        </div>
      )}
      {topic && <div><dt>Học lại</dt><dd><Link href={`/ngu-phap/${topic.id}`}>{topic.title}</Link></dd></div>}
    </dl>
  );
}

/** Đóng thì chỉ thấy loại lỗi và chỗ sai, để tự sửa trước khi mở đáp án. */
export function ErrorCard({ error, label, anchor }: { error: ErrorView; label?: string; anchor?: string }) {
  return (
    <details className="card">
      <summary>
        {label && <b>{label}</b>}{" "}
        <Sentence error={error} />
        <span className="muted">
          {errorName(error.category)}{error.source ? ", bài tập ngữ pháp" : `, ${SEVERITIES[error.severity].toLowerCase()}`}
        </span>
      </summary>
      {/* id nằm trong phần gập để bấm vào chỗ gạch lỗi thì trình duyệt tự mở thẻ. */}
      <div id={anchor} className="card-body">
        <p>Sửa thành <strong lang={error.lang ?? "en"}>{error.fix || "(bỏ đi)"}</strong></p>
        <ErrorExplanation detail={error.detail} category={error.category} lang={error.lang} />
      </div>
    </details>
  );
}

/** Câu gốc với chỗ sai gạch đỏ. Bài điền từ thì đặt câu trả lời sai vào đúng chỗ trống. */
function Sentence({ error: { quote, sentence, source, lang = "en" } }: { error: ErrorView }) {
  const wrong = <span className="wrong">{quote || "(bỏ trống)"}</span>;
  if (!sentence || sentence === quote) return <span lang={lang}>{wrong}</span>;
  if (sentence.includes("___")) {
    const [before, after] = sentence.split("___");
    return <span lang={lang}>{before}{wrong}{after}</span>;
  }
  const at = quote ? sentence.indexOf(quote) : -1;
  if (at >= 0) return <span lang={lang}>{sentence.slice(0, at)}{wrong}{sentence.slice(at + quote.length)}</span>;
  return source ? <><span lang={lang}>{sentence}</span> <span className="muted">Đã trả lời:</span> <span lang={lang}>{wrong}</span></>
    : <span lang={lang}>{wrong}</span>;
}
