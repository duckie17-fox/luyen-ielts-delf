import Link from "next/link";
import { requireSession } from "@/lib/auth";
import { formatDate, todayInVietnam } from "@/lib/dates";
import { exerciseOf } from "@/lib/grammar/content";
import { NOT_REVIEWED } from "@/lib/review";
import { Bar } from "../bar";
import { ErrorCard, errorName, type ErrorView } from "../error-card";
import { Review, type DueError } from "./review";

const PER_SESSION = 20;
const CARD = "id, quote, fix, category, severity, detail, lang, sentence, source";

export default async function ErrorBookPage({ searchParams }: { searchParams: Promise<{ loai?: string }> }) {
  const { supabase } = await requireSession();
  const filter = (await searchParams).loai;
  const today = todayInVietnam();
  const notReviewed = `(${NOT_REVIEWED.join(",")})`;

  let list = supabase.from("errors").select(CARD).order("id", { ascending: false }).limit(50);
  if (typeof filter === "string") list = list.eq("category", filter);
  const [due, upcoming, categories, latest] = await Promise.all([
    supabase.from("errors").select(`${CARD}, box`).lte("due_on", today)
      .not("category", "in", notReviewed).order("due_on").order("id").limit(PER_SESSION)
      .overrideTypes<Omit<DueError, "exercise">[], { merge: false }>(),
    supabase.from("errors").select("due_on").gt("due_on", today)
      .not("category", "in", notReviewed).order("due_on").limit(1),
    supabase.from("errors").select("category").order("id", { ascending: false }).limit(1000),
    list.overrideTypes<(ErrorView & { id: number })[], { merge: false }>(),
  ]);
  const error = due.error ?? upcoming.error ?? categories.error ?? latest.error;
  if (error) throw new Error(`ErrorBookPage: ${error.message}`);

  // Câu ngữ pháp ôn lại bằng chính bài tập gốc.
  const queue: DueError[] = due.data!.map((card) => ({ ...card, exercise: card.source ? exerciseOf(card.source) : null }));
  const counts = new Map<string, number>();
  for (const { category } of categories.data!) counts.set(category, (counts.get(category) ?? 0) + 1);
  const ranked = [...counts].sort((a, b) => b[1] - a[1]);

  if (ranked.length === 0) {
    return (
      <>
        <h1>Sổ lỗi</h1>
        <p>Chưa có lỗi nào. Lỗi trong bài viết đã chấm và câu ngữ pháp làm sai sẽ thành câu ôn ở đây.</p>
        <div className="toolbar">
          <Link className="button" href="/ngu-phap">Làm bài ngữ pháp</Link>
          <Link className="button quiet" href="/viet">Chọn đề để viết</Link>
        </div>
      </>
    );
  }
  return (
    <>
      <h1>Sổ lỗi</h1>
      <div className="columns">
        <section className="section">
          <h2>Ôn hôm nay</h2>
          {queue.length > 0 ? (
            <Review key={queue.map((d) => d.id).join()} due={queue} />
          ) : (
            <p>
              Hôm nay không còn lỗi nào tới hạn.
              {upcoming.data![0] && ` Đợt ôn tiếp theo: ${formatDate(upcoming.data![0].due_on)}.`}
            </p>
          )}
        </section>
        <section className="section">
          <h2>Hay sai nhất</h2>
          <dl className="bars">
            {ranked.map(([category, count]) => (
              <div key={category}>
                <dt><Link href={`/so-loi?loai=${category}`}>{errorName(category)}</Link></dt>
                <dd>
                  <Bar value={count} max={ranked[0][1]} label={errorName(category)} />
                  <span>{count}</span>
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
      <section className="section">
        <h2>{typeof filter === "string" ? errorName(filter) : "Lỗi gần đây"}</h2>
        {typeof filter === "string" && <p><Link href="/so-loi">Xem mọi loại lỗi</Link></p>}
        <div>{latest.data!.map((item) => <ErrorCard key={item.id} error={item} />)}</div>
      </section>
    </>
  );
}
