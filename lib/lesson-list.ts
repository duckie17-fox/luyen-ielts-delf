/** Thứ tự ở đây là thứ tự nên học. slug trùng tên file trong content/lessons/. */
export const LESSONS = [
  { slug: "reading", lang: "en", title: "Reading: cách làm một bài", minutes: 6 },
  { slug: "true-false-not-given", lang: "en", title: "Reading: True, False hay Not Given", minutes: 6 },
  { slug: "headings-multiple-choice", lang: "en", title: "Reading: chọn tiêu đề và trắc nghiệm", minutes: 8 },
  { slug: "writing-task-2", lang: "en", title: "Writing Task 2", minutes: 8 },
  { slug: "task-2-ideas", lang: "en", title: "Writing Task 2: phát triển ý", minutes: 8 },
  { slug: "writing-task-1", lang: "en", title: "Writing Task 1", minutes: 6 },
  { slug: "task-1-processes-maps", lang: "en", title: "Writing Task 1: quy trình và bản đồ", minutes: 8 },
  { slug: "listening", lang: "en", title: "Listening", minutes: 5 },
  { slug: "listening-maps-forms", lang: "en", title: "Listening: bản đồ và biểu mẫu", minutes: 8 },
  { slug: "speaking", lang: "en", title: "Speaking và phát âm", minutes: 8 },
  { slug: "vocabulary", lang: "en", title: "Học từ vựng theo cụm", minutes: 5 },
  { slug: "exam-day", lang: "en", title: "Trước và trong ngày thi", minutes: 4 },
  { slug: "fr-u-ou", lang: "fr", level: "A1", title: "Pronunciation 1: u and ou", minutes: 6 },
  { slug: "fr-am-mui", lang: "fr", level: "A1", title: "Pronunciation 2: nasal vowels", minutes: 8 },
  { slug: "fr-r-am-cam", lang: "fr", level: "A1", title: "Pronunciation 3: r, silent letters and the three e sounds", minutes: 8 },
  { slug: "fr-noi-am", lang: "fr", level: "A1", title: "Pronunciation 4: linking words", minutes: 8 },
  { slug: "fr-eu-nhip", lang: "fr", level: "A1", title: "Pronunciation 5: eu, œu, oi, ui and sentence rhythm", minutes: 8 },
  { slug: "fr-chu-cai-so", lang: "fr", level: "A1", title: "The alphabet, numbers, times and prices", minutes: 10 },
  { slug: "fr-ngu-phap-a1", lang: "fr", level: "A1", title: "Essential A1 grammar", minutes: 10 },
  { slug: "fr-delf-a1", lang: "fr", level: "A1", title: "The four parts of DELF A1", minutes: 8 },
  { slug: "zh-strokes", lang: "zh", title: "Nét chữ và thứ tự viết", minutes: 6 },
  { slug: "zh-pinyin", lang: "zh", title: "Pinyin: những âm dễ nhầm", minutes: 7 },
  { slug: "zh-tones", lang: "zh", title: "Bốn thanh và biến điệu", minutes: 6 },
  { slug: "zh-sentences", lang: "zh", title: "Mẫu câu cơ bản", minutes: 7 },
] as const;

export const lessonItem = (slug: string) => `bai:${slug}`;
