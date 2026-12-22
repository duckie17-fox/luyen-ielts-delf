import { categoryName, SEVERITIES, type ErrorDetail } from "@/lib/writing/feedback";

export type ErrorView = {
  quote: string; fix: string; category: string; severity: keyof typeof SEVERITIES; detail: ErrorDetail;
};

/** Phần giải thích, dùng chung cho trang kết quả, sổ lỗi và lúc ôn. */
export function ErrorExplanation({ detail }: { detail: ErrorDetail }) {
  return (
    <dl className="explain">
      <div><dt>Vì sao sai</dt><dd>{detail.why}</dd></div>
      <div><dt>Cách dùng</dt><dd>{detail.usage}</dd></div>
      <div>
        <dt>Ví dụ</dt>
        <dd lang="en">{detail.examples.map((example) => <p key={example}>{example}</p>)}</dd>
      </div>
      {detail.confusable && <div><dt>Dễ nhầm với</dt><dd>{detail.confusable}</dd></div>}
      {detail.from_vietnamese && <div><dt>Do tiếng Việt</dt><dd>{detail.from_vietnamese}</dd></div>}
      <div>
        <dt>Tập ngay</dt>
        <dd>
          <p lang="en">{detail.practice.question}</p>
          <details><summary>Đáp án</summary><p lang="en">{detail.practice.answer}</p></details>
        </dd>
      </div>
    </dl>
  );
}

/** Đóng thì chỉ thấy loại lỗi và chỗ sai, để tự sửa trước khi mở đáp án. */
export function ErrorCard({ error, label, anchor }: { error: ErrorView; label?: string; anchor?: string }) {
  return (
    <details className="card">
      <summary>
        {label && <b>{label}</b>} <span className="wrong" lang="en">{error.quote}</span>
        <span className="muted">{categoryName(error.category)}, {SEVERITIES[error.severity].toLowerCase()}</span>
      </summary>
      {/* id nằm trong phần gập để bấm vào chỗ gạch lỗi thì trình duyệt tự mở thẻ. */}
      <div id={anchor} className="card-body">
        <p>Sửa thành <strong lang="en">{error.fix || "(bỏ đi)"}</strong></p>
        <ErrorExplanation detail={error.detail} />
      </div>
    </details>
  );
}
