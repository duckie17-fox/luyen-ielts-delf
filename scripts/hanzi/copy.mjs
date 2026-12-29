// Chép dữ liệu nét của những chữ có trong bài từ gói hanzi-writer-data sang public/hanzi.
// Dùng: node scripts/hanzi/copy.mjs <thư mục hanzi-writer-data>
import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";

const source = process.argv[2];
const target = "public/hanzi";
const deck = JSON.parse(readFileSync("content/vocab/zh.json", "utf8"));
const wanted = new Set(deck.topics.flatMap((topic) => topic.cards.flatMap((card) => [...card.term])));
mkdirSync(target, { recursive: true });
for (const file of readdirSync(target)) if (file.endsWith(".json")) rmSync(`${target}/${file}`);
// Tên file là mã Unicode để không phụ thuộc cách máy chủ mã hóa chữ Hán trong địa chỉ.
for (const char of wanted) copyFileSync(`${source}/${char}.json`, `${target}/${char.codePointAt(0).toString(16)}.json`);
console.log(`${wanted.size} chữ`);
