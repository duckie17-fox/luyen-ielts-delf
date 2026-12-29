# Khuôn nội dung

Mọi nội dung là JSON trong `content/`. Ngôn ngữ giải thích: IELTS và tiếng Trung bằng tiếng Việt, xưng "anh"; **tiếng Pháp hoàn toàn bằng tiếng Anh** (nghĩa, bản dịch, ghi chú, quy tắc, `why`, `topic`, `help`...), gọi người học là "you", tiếng Anh giản dị khoảng B2. Không chép đề Cambridge, IELTS.org, France Éducation international hay sách. Kiểm bằng `npx vitest run tests/content.test.ts`.

## 1. Đề đọc và đề nghe

Mỗi đề có hai file cùng tên: `<id>.json` (gửi xuống trình duyệt, KHÔNG chứa đáp án hay lời thoại) và `<id>.answers.json`. Đề nghe có thêm `<id>.script.json`.

`<id>.json`:
```
{ "id", "title", "parts": [ { "title", "topic" (tiếng Việt, 2–5 chữ), "paragraphs": [{ "label"?: "A", "text" }], "groups": [...] } ] }
```
Đề nghe: `"paragraphs": []`. Số câu chạy liên tục qua các part, bắt đầu từ 1.

`groups` (mỗi nhóm có `"instruction"` bằng ngôn ngữ của đề):
| kind | Trường riêng |
|---|---|
| `tfng`, `ynng` | `items: [{n, text}]` |
| `headings`, `match` | `options: [{key: "A", text}]`, `items: [{n, text}]` |
| `choice` | `items: [{n, text, options: [{key: "A", text}, ...]}]` |
| `multi` | `numbers: [21, 22]`, `options` (5 phương án, chọn 2) |
| `gap` | `limit` (số từ tối đa), `number?: true` (được thêm một con số), `title`, `lines: ["Name: {1}", "**Tiêu đề nhỏ**"]`, `flow?: true` (sơ đồ quy trình, mỗi dòng một bước) |
| `table` | `limit`, `number?`, `title`, `head: ["Day", "Activity"]`, `rows: [["Monday", "{5} class"]]` |
| `map` | `items: [{n, text}]`, `letters: ["A".."H"]`, `figure` |

`{5}` là ô trống của câu 5. `figure` của `map` vẽ trên khung 640 x 420, mảng các hình:
`{"rect":[x,y,w,h],"text"?}` · `{"path":[[x,y],...]}` (đường đi) · `{"water":[x,y,w,h],"text"?}` · `{"label":[x,y],"text"}` · `{"key":[x,y],"text":"A"}` (chữ cái cần chọn). Có mũi tên bắc thì ghi `{"north":[x,y]}`. Các hình không đè nhau, chữ vừa trong khung.

`<id>.answers.json`: `{ "1": { "accept": ["đáp án", "biến thể viết khác"], "evidence", "why" } }`
- `evidence`: nguyên văn từng ký tự, xuất hiện ĐÚNG MỘT LẦN trong bài đọc (nằm trong một đoạn) hoặc trong một câu thoại. `null` khi đáp án là NOT GIVEN.
- `why`: 1–2 câu tiếng Việt chỉ ra chỗ diễn đạt lại, và vì sao phương án dễ nhầm lại sai.
- Câu điền: `accept` ghi đủ cách viết đúng ("7.30", "7:30", "half past seven"; "£45", "45", "45 pounds"; "colour", "color"). Chấm không phân biệt hoa thường.
- Với `multi`, mỗi số giữ một chữ cái đúng.

`<id>.script.json` (đề nghe):
```
{ "parts": [ { "voices": { "Anna": "bf_isabella", "Mark": "am_michael" }, "lines": [
  { "who": "narrator", "text": "You will hear ..." }, { "pause": 25 },
  { "who": "Anna", "text": "Good morning.", "say"?: "cách đọc khi khác cách viết" } ] } ] }
```
Giọng tiếng Pháp: `ff_siwis` (nữ), `fr_pierre` (nam). `fr_jessica` (nữ) nhòe âm hơn, chỉ dùng khi một phần có hai vai nữ. `narrator` không khai trong `voices`. Mỗi `text` là một lượt nói, dưới 60 từ; bài nói dài thì cắt thành nhiều dòng cùng một người.

Trong script, `{ "repeat": true }` phát lại mọi câu thoại từ sau lời dẫn (narrator) gần nhất, dùng cho đề DELF nghe hai lần.

## 2. Ngữ pháp: `content/grammar/<id>.json`

```
{ "id": "en-articles", "lang": "en", "level": "B2", "title": tiếng Việt, "summary": một câu nói học xong làm được gì,
  "rules": [ { "title", "body": 1–3 câu tiếng Việt, "examples": [ { "text": câu tiếng Anh/Pháp, "meaning": dịch } ] } ],
  "mistakes": [ { "wrong", "right", "why" } ],
  "exercises": [ 12 câu ], "placement": [ 2 câu ] }
```
Câu bài tập có `"type"`, `"prompt"`, `"answer": [...]`, `"why"`:
| type | prompt | answer |
|---|---|---|
| `choice` | câu có `___`, kèm `options` 3–4 lựa chọn; lựa chọn không mạo từ ghi `–` | đúng một lựa chọn |
| `fill` | câu có đúng một `___`, gợi ý trong ngoặc: `She ___ (live) here since 2019.` | mọi dạng đúng |
| `fix` | một câu có đúng một lỗi | cả câu đã sửa, mọi cách sửa hợp lý |
| `rewrite` | câu gốc, kèm `"cue"`: yêu cầu ngắn bằng tiếng Việt, ví dụ "Bắt đầu bằng Although" | cả câu, mọi cách viết đúng |

Chấm bỏ qua hoa thường, dấu chấm cuối câu và kiểu nháy; mọi khác biệt khác đều tính sai. Vì vậy câu `fix` và `rewrite` phải ngắn và yêu cầu đủ chặt để chỉ có vài đáp án, và liệt kê hết. `placement` chỉ dùng `choice` hoặc `fill`, là câu tiêu biểu nhất của chủ điểm, không trùng với `exercises`.

## 3. Thẻ từ: `content/vocab/<lang>.json`

`{ "topics": [ { "id", "title", "cards": [ { "id", "term", "meaning", "example", "translation"?, "also"?, "note" } ] } ] }`. `example` có đúng một cặp `[ ]` bao phần phải gõ lại. `also` là cách nói khác cũng đúng, bắt đầu bằng cùng chữ cái. Không đổi `id` đã dùng.

## 4. Nói: `content/speaking.json`

```
{ "sets": [ { "id": "s01", "topic": tiếng Việt,
  "part1": [ { "topic": "Work", "questions": [4 câu] }, { ... } ],
  "part2": { "card": "Describe ...", "points": [4 ý], "followUps": [1–2 câu],
             "ideas": [3 hướng triển khai, tiếng Việt], "phrases": [ { "text", "meaning" } x5 ], "sample": bài mẫu 200–240 từ },
  "part3": { "questions": [5 câu], "tips": [2 gợi ý tiếng Việt] } } ] }
```

## 5. DELF: `content/delf/` và `content/delf-tasks/`

Phần nghe và đọc dùng đúng khuôn mục 1, đặt trong `content/delf/`. Đề nghe thêm `"lang": "fr"` và `"speed"` (A1: 0.85, A2: 0.95) ở đầu file script. Câu hỏi và hướng dẫn bằng tiếng Pháp, `why` và `topic` bằng tiếng Việt.

Phần viết và nói: `content/delf-tasks/<cấp>.json`
```
{ "level": "A1",
  "writing": [ { "title", "minutes", "minWords", "instruction": đề bằng tiếng Pháp, "help": đề nghĩa là gì, tiếng Việt,
                 "sample": bài mẫu, "notes": [2–4 điểm ngữ pháp, cách dùng trong bài mẫu], "checklist": [4–5 câu tự kiểm] } ],
  "speaking": [ { "title", "minutes", "instruction", "help", "prompts": [câu giám khảo hỏi hoặc gợi ý trên thẻ, tiếng Pháp],
                  "sample": [ { "who": "Examinateur" | "Candidat", "text" } ], "notes", "checklist" } ] }
```

## 6. Thẻ tiếng Pháp theo bậc

`fr.json` và `fr-daily.json` (A1), `fr-a2.json` (A2), `fr-b1.json` (B1). Chủ đề mới có thêm tiền tố bậc trong `id`: `daily-`, `a2-`, `b1-`. `term` của danh từ luôn có mạo từ (le, la, l' kèm "(m)" hoặc "(f)" trong `note` khi không thấy giống).

## 7. Tiếng Trung: `content/vocab/zh.json`

Chữ giản thể, giọng phổ thông. Cùng khung `topics` với mục 3, mỗi thẻ:
```
{ "id": "zh-greetings-01", "term": "你好", "pinyin": "nǐ hǎo", "hanviet": "nhĩ hảo", "meaning": "xin chào",
  "example": "[你好]，我叫小明。", "examplePinyin": "Nǐ hǎo, wǒ jiào Xiǎomíng.", "translation": "Xin chào, tôi tên là Tiểu Minh.",
  "note": 1–2 câu tiếng Việt: cách dùng, mẹo nhớ chữ, hoặc chỗ khác với tiếng Việt }
```
- `term` 1–4 chữ. `pinyin` có dấu thanh, tách bằng dấu cách theo từng chữ, ghi thanh gốc (nǐ hǎo, không ghi biến điệu); riêng 不 và 一 cũng ghi thanh gốc. Thanh nhẹ không dấu.
- `hanviet` tách theo từng chữ, đúng số chữ của `term`.
- `example` có đúng một cặp `[ ]` bao đúng `term`, tối đa 14 chữ, chỉ dùng từ dễ.
