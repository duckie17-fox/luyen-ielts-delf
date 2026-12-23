/** Thứ tự ở đây là thứ tự nên học. slug trùng tên file trong content/lessons/. */
export const LESSONS = [
  { slug: "reading", lang: "en", title: "Reading: cách làm một bài", minutes: 6 },
  { slug: "true-false-not-given", lang: "en", title: "Reading: True, False hay Not Given", minutes: 6 },
  { slug: "writing-task-2", lang: "en", title: "Writing Task 2", minutes: 8 },
  { slug: "writing-task-1", lang: "en", title: "Writing Task 1", minutes: 6 },
  { slug: "listening", lang: "en", title: "Listening", minutes: 5 },
  { slug: "speaking", lang: "en", title: "Speaking và phát âm", minutes: 8 },
  { slug: "vocabulary", lang: "en", title: "Học từ vựng theo cụm", minutes: 5 },
  { slug: "exam-day", lang: "en", title: "Trước và trong ngày thi", minutes: 4 },
  { slug: "fr-u-ou", lang: "fr", title: "Phát âm 1: u và ou", minutes: 6 },
  { slug: "fr-am-mui", lang: "fr", title: "Phát âm 2: âm mũi", minutes: 8 },
  { slug: "fr-r-am-cam", lang: "fr", title: "Phát âm 3: r, chữ câm và ba âm e", minutes: 8 },
  { slug: "fr-noi-am", lang: "fr", title: "Phát âm 4: nối âm", minutes: 8 },
  { slug: "fr-ngu-phap-a1", lang: "fr", title: "Ngữ pháp A1 tối thiểu", minutes: 10 },
  { slug: "fr-delf-a1", lang: "fr", title: "Bốn phần thi DELF A1", minutes: 8 },
] as const;

export const lessonItem = (slug: string) => `bai:${slug}`;
