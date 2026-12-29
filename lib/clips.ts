const PRIME = BigInt("0x100000001b3");

/** Địa chỉ file đọc sẵn của một câu, đặt tên theo mã FNV-1a 64 bit. scripts/audio/say.py dùng đúng cách tính này. */
export function clipUrl(text: string, lang: "fr" | "en" | "zh"): string {
  let hash = BigInt("0xcbf29ce484222325");
  for (const byte of new TextEncoder().encode(text.normalize("NFC").replace(/\s+/g, " ").trim())) {
    hash = BigInt.asUintN(64, (hash ^ BigInt(byte)) * PRIME);
  }
  return `/audio/say/${lang}-${hash.toString(16).padStart(16, "0")}.mp3`;
}
