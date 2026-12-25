/** Tên đề dạng "Loại: chủ đề" tách thành loại và chủ đề viết hoa chữ đầu. */
export function splitTitle(title: string): [kind: string, topic: string] {
  const at = title.indexOf(": ");
  if (at < 0) return ["", title];
  const topic = title.slice(at + 2);
  return [title.slice(0, at), topic.charAt(0).toLocaleUpperCase("vi") + topic.slice(1)];
}
