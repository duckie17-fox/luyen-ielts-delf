import Link from "next/link";
import { formatBand } from "@/lib/dates";

/** Band hiện tại và đích, đặt ở đầu trang kỹ năng. */
export function BandFigures({ band, target }: { band: number | null; target: number }) {
  return (
    <dl className="figures">
      {band !== null ? <div><dt>band ước lượng</dt><dd>{formatBand(band)}</dd></div>
        : <div><dt>chưa có band, <Link href="/dau-vao">làm test đầu vào</Link></dt><dd>–</dd></div>}
      <div className="goal"><dt>đích</dt><dd>{formatBand(target)}</dd></div>
    </dl>
  );
}
