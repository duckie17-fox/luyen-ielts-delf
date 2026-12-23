import { useCallback, useEffect, useState } from "react";

const LOCALES = { fr: "fr-FR", en: "en-GB" } as const;
const NAMES = { fr: "tiếng Pháp", en: "tiếng Anh" } as const;
export type SpeechLang = keyof typeof LOCALES;

/** Giọng đọc có sẵn của trình duyệt. Chrome có giọng Google, nghe tự nhiên hơn giọng của máy. */
function pickVoice(lang: SpeechLang) {
  const voices = speechSynthesis.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith(lang));
  const local = voices.filter((voice) => voice.lang.replace("_", "-") === LOCALES[lang]);
  return [...local, ...voices].find((voice) => voice.name.startsWith("Google")) ?? local[0] ?? voices[0];
}

export function useSpeech() {
  const [problem, setProblem] = useState("");

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    speechSynthesis.getVoices(); // Chrome tải danh sách giọng sau lần gọi đầu
    return () => speechSynthesis.cancel();
  }, []);

  const say = useCallback((text: string, lang: SpeechLang) => {
    const voice = "speechSynthesis" in window ? pickVoice(lang) : undefined;
    if (!voice) {
      setProblem(`Trình duyệt này chưa có giọng đọc ${NAMES[lang]}. Mở bằng Chrome hoặc Edge trên máy tính rồi thử lại.`);
      return;
    }
    setProblem("");
    const speech = new SpeechSynthesisUtterance(text);
    speech.voice = voice;
    speech.lang = voice.lang;
    speech.rate = 0.85;
    speechSynthesis.cancel();
    speechSynthesis.speak(speech);
  }, []);

  return { say, problem };
}
