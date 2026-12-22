// Khớp với ràng buộc check của study_log.skill trong database.
export const SKILLS = {
  listening: "IELTS Listening",
  reading: "IELTS Reading",
  writing: "IELTS Writing",
  speaking: "IELTS Speaking",
  vocabulary: "Từ vựng tiếng Anh",
  mock_test: "Đề thi thử",
  french: "Tiếng Pháp",
} as const;

export type Skill = keyof typeof SKILLS;
export const isSkill = (value: string): value is Skill => Object.hasOwn(SKILLS, value);
