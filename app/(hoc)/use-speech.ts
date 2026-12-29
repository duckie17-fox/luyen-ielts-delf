import { useCallback, useEffect, useRef, useState } from "react";
import { clipUrl } from "@/lib/clips";

const LOCALES = { fr: "fr-FR", en: "en-GB", zh: "zh-CN" } as const;
const NAMES = { fr: "tiếng Pháp", en: "tiếng Anh", zh: "tiếng Trung" } as const;
export type SpeechLang = keyof typeof LOCALES;

/** Giọng đọc có sẵn của trình duyệt. Chrome có giọng Google, nghe tự nhiên hơn giọng của máy. */
function pickVoice(lang: SpeechLang) {
  const voices = speechSynthesis.getVoices().filter((voice) => voice.lang.toLowerCase().startsWith(lang));
  const local = voices.filter((voice) => voice.lang.replace("_", "-") === LOCALES[lang]);
  return [...local, ...voices].find((voice) => voice.name.startsWith("Google")) ?? local[0] ?? voices[0];
}

/** Đọc một câu: dùng file đọc sẵn, không có file thì nhờ giọng của trình duyệt. */
export function useSpeech() {
  const [problem, setProblem] = useState("");
  const audio = useRef<HTMLAudioElement | null>(null);
  const turn = useRef(0); // bấm câu mới thì câu cũ dừng và không được đọc bù

  const stop = useCallback(() => {
    turn.current++;
    audio.current?.pause();
    if ("speechSynthesis" in window) speechSynthesis.cancel();
  }, []);

  useEffect(() => {
    if ("speechSynthesis" in window) speechSynthesis.getVoices(); // Chrome tải danh sách giọng sau lần gọi đầu
    return stop;
  }, [stop]);

  const browserVoice = useCallback((text: string, lang: SpeechLang, done: () => void) => {
    const voice = "speechSynthesis" in window ? pickVoice(lang) : undefined;
    if (!voice) {
      setProblem(`Chưa phát được giọng đọc ${NAMES[lang]}. Kiểm tra mạng, hoặc mở bằng Chrome hay Edge trên máy tính.`);
      return done();
    }
    const speech = new SpeechSynthesisUtterance(text);
    speech.voice = voice;
    speech.lang = voice.lang;
    speech.rate = 0.85;
    speech.onend = speech.onerror = done;
    speechSynthesis.speak(speech);
  }, []);

  /** Xong khi đọc hết câu, hoặc khi bị ngắt. Trả về false nếu bị ngắt. */
  const say = useCallback((text: string, lang: SpeechLang) => {
    stop();
    const mine = turn.current;
    setProblem("");
    return new Promise<boolean>((resolve) => {
      const done = () => resolve(turn.current === mine);
      const player = new Audio(clipUrl(text, lang));
      audio.current = player;
      player.onended = player.onpause = done;
      player.play().catch(() => {
        if (turn.current === mine) browserVoice(text, lang, done);
        else done();
      });
    });
  }, [stop, browserVoice]);

  return { say, stop, problem };
}
