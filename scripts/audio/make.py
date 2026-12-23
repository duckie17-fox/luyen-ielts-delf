"""Từ <id>.script.json tạo một file mp3 cho mỗi phần và giờ của từng câu."""
import json
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
import soundfile as sf

sys.path.insert(0, str(Path(__file__).parent))
from voices import RATE, Voices, sentences  # noqa: E402

NARRATOR = {"en": ["bf_emma"], "fr": ["ff_siwis", "fr_pierre"]}


def make(models: str, base: str, index: int, out: str):
    script = json.loads(Path(f"{base}.script.json").read_text())
    part = script["parts"][index]
    speed = script.get("speed", 1.0)
    narrators = NARRATOR[script.get("lang", "en")]
    # Người dẫn dùng giọng chưa ai đóng vai; hết giọng thì dùng giọng đầu.
    narrator = next((voice for voice in narrators if voice not in part["voices"].values()), narrators[0])
    voices = {**part["voices"], "narrator": narrator}
    reader, chunks, pieces, clock, before = Voices(models), [], [], 0.0, None

    def add(audio):
        nonlocal clock
        chunks.append(audio)
        clock += len(audio) / RATE

    def silence(seconds):
        add(np.zeros(int(seconds * RATE), dtype=np.float32))

    silence(0.5)
    # Phát lại từ câu thoại đầu tiên sau lời dẫn gần nhất tới câu thoại cuối cùng.
    turn = until = 0
    speaker = "narrator"
    for number, line in enumerate(part["lines"]):
        if "pause" in line:
            silence(line["pause"])
            before = None
            continue
        if "repeat" in line:
            for audio in chunks[turn:until]:
                add(audio)
            continue
        if before is not None:
            silence(0.45 if before != line["who"] else 0.6)
        if line["who"] != "narrator" and speaker == "narrator":
            turn = len(chunks)
        before = speaker = line["who"]
        whole = [(0, line["say"])] if "say" in line else list(sentences(line["text"]))
        for order, (offset, sentence) in enumerate(whole):
            if order:
                silence(0.3)
            start = clock
            add(reader.speak(sentence, voices[line["who"]], speed))
            if speaker != "narrator":
                until = len(chunks)
            pieces.append({"line": number, "from": offset, "at": round(start, 2), "end": round(clock, 2)})
    silence(0.5)
    name = f"{Path(base).name}-{index + 1}"
    wav = f"{out}/{name}.wav"
    sf.write(wav, np.concatenate(chunks), RATE)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-ac", "1", "-b:a", "40k", f"{out}/{name}.mp3"], check=True)
    Path(wav).unlink()
    print(name, round(clock), "giây", flush=True)
    return {"seconds": round(clock, 1), "pieces": pieces}


if __name__ == "__main__":
    models, bases = sys.argv[1], sys.argv[2:]
    out = "public/audio"
    Path(out).mkdir(parents=True, exist_ok=True)
    with ProcessPoolExecutor(4) as pool:
        jobs = {b: [pool.submit(make, models, b, i, out)
                    for i in range(len(json.loads(Path(f"{b}.script.json").read_text())["parts"]))] for b in bases}
        for base, parts in jobs.items():
            result = {"parts": [job.result() for job in parts]}
            Path(f"{base}.audio.json").write_text(json.dumps(result, separators=(",", ":")) + "\n")
