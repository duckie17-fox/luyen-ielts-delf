"""Đọc sẵn từng câu ngắn: thẻ từ, chữ bấm được trong bài học, ví dụ ngữ pháp, câu giám khảo hỏi.

Tên file là mã của chính câu đó (giống lib/clips.ts), nên câu đã có file thì bỏ qua, câu không còn dùng thì xóa file.
"""
import json
import re
import subprocess
import sys
import unicodedata
from concurrent.futures import ProcessPoolExecutor
from functools import cache
from pathlib import Path

import soundfile as sf

sys.path.insert(0, str(Path(__file__).parent))
from voices import RATE, Voices  # noqa: E402

OUT = Path("public/audio/say")
VOICE = {"en": "bf_emma", "fr": "ff_siwis", "zh": "zf_001"}
SPEED = {"en": 0.95, "fr": 0.85, "zh": 0.8}


def tidy(text: str) -> str:
    return re.sub(r"\s+", " ", unicodedata.normalize("NFC", text)).strip()


def name(lang: str, text: str) -> str:
    value = 0xCBF29CE484222325
    for byte in tidy(text).encode():
        value = (value ^ byte) * 0x100000001B3 % 2**64
    return f"{lang}-{value:016x}"


def texts():
    content = Path("content")
    for file, lang in (("en", "en"), ("fr", "fr"), ("fr-a2", "fr"), ("fr-daily", "fr"), ("fr-b1", "fr"), ("zh", "zh")):
        for topic in json.loads((content / f"vocab/{file}.json").read_text())["topics"]:
            for card in topic["cards"]:
                yield lang, card["term"]
                yield lang, re.sub(r"[\[\]]", "", card["example"])
    for file in sorted((content / "lessons").glob("*.md")):
        yield from re.findall(r"\{(fr|en|zh):([^}]+)\}", file.read_text())
    for file in sorted((content / "grammar").glob("*.json")):
        for rule in json.loads(file.read_text())["rules"]:
            for example in rule["examples"]:
                yield file.name[:2], example["text"]
    # Các câu dẫn ở đây phải giống turnsOf trong lib/speaking.ts.
    source = Path("lib/speaking.ts").read_text()
    yield "en", re.search(r'CARD_INTRO =\s*"([^"]+)"', source)[1]
    for item in json.loads((content / "speaking.json").read_text())["sets"]:
        for i, block in enumerate(item["part1"]):
            topic = block["topic"][0].lower() + block["topic"][1:]
            yield "en", f"{'Let' + chr(39) + 's talk about' if i == 0 else 'Let' + chr(39) + 's move on to'} {topic}."
            yield from (("en", question) for question in block["questions"])
        yield "en", item["part2"]["card"]
        yield from (("en", question) for question in item["part2"]["followUps"] + item["part3"]["questions"])
    for file in sorted((content / "delf-tasks").glob("*.json")):
        for task in json.loads(file.read_text())["speaking"]:
            yield from (("fr", prompt) for prompt in task["prompts"])
            yield from (("fr", line["text"]) for line in task["sample"])


reader = cache(Voices)  # mỗi tiến trình nạp mô hình một lần


def work(models: str, batch: list):
    for lang, text in batch:
        target = OUT / f"{name(lang, text)}.mp3"
        wav = target.with_suffix(".wav")
        # Từ rời không có dấu câu thì thêm dấu chấm cho giọng xuống tự nhiên.
        spoken = text if re.search(r"[.!?…。！？]$", text) else f"{text}{'。' if lang == 'zh' else '.'}"
        sf.write(wav, reader(models).speak(spoken, VOICE[lang], SPEED[lang]), RATE)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(wav), "-ac", "1", "-b:a", "32k", str(target)], check=True)
        wav.unlink()
    return len(batch)


if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    wanted = {name(lang, text): (lang, tidy(text)) for lang, text in texts()}
    for file in OUT.glob("*"):
        if file.stem not in wanted or file.suffix != ".mp3":
            file.unlink()
    missing = [item for key, item in sorted(wanted.items()) if not (OUT / f"{key}.mp3").exists()]
    print(f"Cần {len(wanted)} câu, còn thiếu {len(missing)}", flush=True)
    if "--list" in sys.argv:
        sys.exit()
    with ProcessPoolExecutor(4) as pool:
        batches = [missing[i:i + 25] for i in range(0, len(missing), 25)]
        done = 0
        for count in pool.map(work, [sys.argv[1]] * len(batches), batches):
            done += count
            print(done, flush=True)
