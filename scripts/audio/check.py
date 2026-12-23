"""Cho máy nghe lại đoạn chứa dẫn chứng của từng câu và báo câu không nghe ra đáp án. Dùng Whisper small, nghe được cả hai tiếng."""
import json
import re
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor
from difflib import SequenceMatcher
from pathlib import Path

import numpy as np
import sherpa_onnx

RATE = 16000
clean = lambda text: re.findall(r"[^\W_]+", text.lower().replace("'", "").replace("’", ""))  # noqa: E731


def check(models: str, base: str, index: int):
    folder = f"{models}/sherpa-onnx-whisper-small"
    script = json.loads(Path(f"{base}.script.json").read_text())
    ears = sherpa_onnx.OfflineRecognizer.from_whisper(
        encoder=f"{folder}/small-encoder.int8.onnx", decoder=f"{folder}/small-decoder.int8.onnx",
        tokens=f"{folder}/small-tokens.txt", language=script.get("lang", "en"), num_threads=1)
    name = Path(base).name
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", f"public/audio/{name}-{index + 1}.mp3", "-f", "f32le",
                          "-ar", str(RATE), "-"], check=True, capture_output=True).stdout
    audio = np.frombuffer(raw, dtype=np.float32)
    lines = script["parts"][index]["lines"]
    pieces = json.loads(Path(f"{base}.audio.json").read_text())["parts"][index]["pieces"]
    keys = json.loads(Path(f"{base}.answers.json").read_text())

    def hear(numbers):
        text = []
        for number in numbers:
            own = [p for p in pieces if p["line"] == number]
            for start in range(int(own[0]["at"] * RATE), int(own[-1]["end"] * RATE), 28 * RATE):
                stream = ears.create_stream()
                piece = audio[start:min(start + 28 * RATE, int((own[-1]["end"] + 0.1) * RATE))]
                stream.accept_waveform(RATE, np.pad(piece, RATE // 3))  # câu quá ngắn mà không có khoảng lặng thì máy dễ nghe nhầm
                ears.decode_stream(stream)
                text.append(stream.result.text)
        return " ".join(text)

    report = []
    for n, key in keys.items():
        at = [i for i, line in enumerate(lines) if key["evidence"] and line.get("who", "narrator") != "narrator" and key["evidence"] in line["text"]]
        if not at:
            continue
        heard, said = hear(at), lines[at[0]]["text"]
        ratio = SequenceMatcher(None, clean(said), clean(heard)).ratio()
        spoken = [a for a in key["accept"] if len(a) > 1]
        found = any(" ".join(clean(a)) in " ".join(clean(heard)) for a in spoken) or not spoken
        if not found or ratio < 0.8:
            report.append(f"{name} câu {n} ({ratio:.2f}) đáp án {key['accept'][:3]}\n   viết: {said}\n   nghe: {heard.strip()}")
    return report


if __name__ == "__main__":
    models, bases = sys.argv[1], sys.argv[2:]
    with ProcessPoolExecutor(4) as pool:
        jobs = [pool.submit(check, models, b, i) for b in bases
                for i in range(len(json.loads(Path(f"{b}.script.json").read_text())["parts"]))]
        found = [line for job in jobs for line in job.result()]
    print("\n".join(found) or "Máy nghe ra mọi đáp án.")
