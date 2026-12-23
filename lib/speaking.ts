import data from "@/content/speaking.json";

export type SpeakingSet = {
  id: string; topic: string;
  part1: { topic: string; questions: string[] }[];
  part2: {
    card: string; points: string[]; followUps: string[]; ideas: string[];
    phrases: { text: string; meaning: string }[]; sample: string;
  };
  part3: { questions: string[]; tips: string[] };
};

export const SPEAKING_SETS = data.sets as SpeakingSet[];
export const findSet = (id: string) => SPEAKING_SETS.find((set) => set.id === id);

/** Một lượt giám khảo hỏi. talk: số giây nên nói; hard: tới giờ thì dừng; prepare: giây chuẩn bị trước khi nói. */
export type Turn = { part: 1 | 2 | 3; intro?: string; question: string; talk: number; hard?: boolean; prepare?: number };

export const CARD_INTRO =
  "Now I'm going to give you a topic. You have one minute to prepare, then please talk about it for one to two minutes.";

export function turnsOf(set: SpeakingSet, parts: number[]): Turn[] {
  const turns: Turn[] = [
    ...set.part1.flatMap(({ topic, questions }, i) => questions.map((question, q): Turn => ({
      part: 1, question, talk: 25,
      intro: q > 0 ? undefined : `${i === 0 ? "Let's talk about" : "Let's move on to"} ${topic.charAt(0).toLowerCase()}${topic.slice(1)}.`,
    }))),
    { part: 2, intro: CARD_INTRO, question: set.part2.card, talk: 120, hard: true, prepare: 60 },
    ...set.part2.followUps.map((question): Turn => ({ part: 2, question, talk: 20 })),
    ...set.part3.questions.map((question): Turn => ({ part: 3, question, talk: 50 })),
  ];
  return turns.filter((turn) => parts.includes(turn.part));
}

/** Mô tả tự viết, gọn hơn bảng tiêu chí chính thức. */
export const SPEAKING_CRITERIA = {
  fluency: {
    title: "Trôi chảy và mạch lạc", ask: "Nghe lại Part 2: anh có dừng lâu để tìm từ không?",
    levels: { 5: "Dừng nhiều, hay nói lại từ đầu câu", 6: "Nói dài được nhưng có lúc mất mạch hoặc lặp ý", 7: "Nói liền mạch, chỉ thỉnh thoảng ngập ngừng", 8: "Trôi chảy, chỉ dừng để nghĩ ý chứ không tìm từ" },
  },
  lexical: {
    title: "Từ vựng", ask: "Đếm xem một tính từ như good, nice, important lặp mấy lần.",
    levels: { 5: "Đủ cho chuyện quen thuộc, chủ đề lạ thì bí từ", 6: "Bàn được nhiều chủ đề, đôi khi dùng từ sai", 7: "Diễn đạt lại được khi thiếu từ, có vài cụm tự nhiên", 8: "Chính xác và linh hoạt, dùng được thành ngữ đúng chỗ" },
  },
  grammar: {
    title: "Ngữ pháp", ask: "Chọn năm câu bất kỳ: mấy câu không có lỗi thì, số ít số nhiều, mạo từ?",
    levels: { 5: "Phần lớn là câu đơn, câu dài hay sai", 6: "Có câu phức nhưng còn lỗi đều đều", 7: "Nhiều câu không lỗi, cấu trúc đa dạng", 8: "Phần lớn câu không lỗi" },
  },
  pronunciation: {
    title: "Phát âm", ask: "Nghe lại âm cuối (-s, -ed, -t) và trọng âm: có câu nào chính anh khó nghe ra?",
    levels: { 5: "Nhiều từ phải nghe lại mới hiểu", 6: "Hiểu được, nhưng âm cuối và trọng âm hay mất", 7: "Dễ hiểu, có nhấn từ chính trong câu", 8: "Dễ hiểu từ đầu tới cuối, ngữ điệu tự nhiên" },
  },
} as const;
export type Criterion = keyof typeof SPEAKING_CRITERIA;
export const CRITERIA = Object.keys(SPEAKING_CRITERIA) as Criterion[];
export type SelfBands = Record<Criterion, number>;

/** Trung bình bốn tiêu chí, làm tròn xuống nửa band vì tự chấm thường rộng tay. */
export const overallBand = (bands: SelfBands) =>
  Math.floor((CRITERIA.reduce((sum, key) => sum + bands[key], 0) / CRITERIA.length) * 2) / 2;
