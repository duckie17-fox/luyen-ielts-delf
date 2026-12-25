/** Ghép các câu trả lời đã ghi thành file WAV một kênh, 16 kHz: đủ rõ cho giọng nói và ứng dụng nào cũng đọc được. */
const RATE = 16_000;
const GAP = 0.8; // giây lặng giữa hai câu trả lời

export function encodeWav(pieces: Float32Array[], rate = RATE, gap = GAP): Blob {
  const pause = Math.round(rate * gap);
  const length = pieces.reduce((sum, piece) => sum + piece.length + pause, 0);
  const view = new DataView(new ArrayBuffer(44 + length * 2));
  const write = (at: number, text: string) => [...text].forEach((char, i) => view.setUint8(at + i, char.charCodeAt(0)));
  write(0, "RIFF"); view.setUint32(4, 36 + length * 2, true); write(8, "WAVEfmt ");
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true);
  view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true);
  write(36, "data"); view.setUint32(40, length * 2, true);
  let at = 44;
  for (const piece of pieces) {
    for (const sample of piece) {
      view.setInt16(at, Math.max(-1, Math.min(1, sample)) * 0x7fff, true);
      at += 2;
    }
    at += pause * 2;
  }
  return new Blob([view.buffer], { type: "audio/wav" });
}

export async function toWav(blobs: Blob[]): Promise<Blob> {
  const context = new OfflineAudioContext(1, 1, RATE); // decodeAudioData đổi luôn về tần số này
  const pieces: Float32Array[] = [];
  for (const blob of blobs) {
    const buffer = await context.decodeAudioData(await blob.arrayBuffer());
    const mono = new Float32Array(buffer.length);
    for (let channel = 0; channel < buffer.numberOfChannels; channel++)
      buffer.getChannelData(channel).forEach((sample, i) => { mono[i] += sample / buffer.numberOfChannels; });
    pieces.push(mono);
  }
  return encodeWav(pieces);
}

/** Gemini bản thường nhận tối đa 10 phút âm thanh mỗi lần, nên bài dài chia thành nhiều file. */
export function splitForUpload<T extends { seconds: number }>(clips: T[], limit = 9.5 * 60): T[][] {
  const files: T[][] = [];
  let total = Infinity;
  for (const clip of clips) {
    const seconds = clip.seconds + GAP;
    if (total + seconds > limit) {
      files.push([]);
      total = 0;
    }
    files.at(-1)!.push(clip);
    total += seconds;
  }
  return files;
}
