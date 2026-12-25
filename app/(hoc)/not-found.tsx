import Link from "next/link";
import { Head } from "./head";

export default function NotFound() {
  return (
    <>
      <Head title="Không có trang này" lead="Địa chỉ sai, hoặc bài đã được xóa." />
      <p><Link className="button" href="/">Về trang Hôm nay</Link></p>
    </>
  );
}
