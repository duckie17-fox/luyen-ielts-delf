"""Hai bộ đọc chung một hàm: Kokoro cho tiếng Anh, tiếng Trung và ff_siwis, UPMC (định dạng Piper) cho hai giọng Pháp còn lại."""
import json
import re
import unicodedata
from pathlib import Path

import numpy as np
import onnxruntime
from kokoro_onnx import Kokoro

RATE = 24000
UPMC = {"fr_jessica": 0, "fr_pierre": 1}
LANG = {"b": "en-gb", "a": "en-us", "f": "fr-fr"}
# espeak đọc các từ này theo tiếng Anh, dạng "(en)dˈɒs(fr)". Thay bằng cách đọc tiếng Pháp.
FRENCH = {
    "dˈɒs": "dˈo", "bɹˈʌnz": "bʁˈœ̃", "dɪdˈɪθ": "dedˈit", "fˈʊtbɔːl": "futbˈol", "kˈampɪŋ": "kɑ̃pˈiŋ", "mˈaθs": "mˈat",
    "pˈɑːkɪŋ": "paʁkˈiŋ", "pˈʊl": "pˈyl", "wˈiːkˈɛnd": "wikˈɛnd", "tˈiːʃˈɜːt": "tiʃˈœʁt",
}


class Voices:
    def __init__(self, models: str, threads: int = 1):
        options = onnxruntime.SessionOptions()
        options.intra_op_num_threads = threads
        root = Path(models)
        session = onnxruntime.InferenceSession(str(root / "model.onnx"), options, providers=["CPUExecutionProvider"])
        self.kokoro = Kokoro.from_session(session, str(root / "voices.bin"))
        self.root, self.options, self.upmc, self.zh = root, options, None, None

    def phonemes(self, text: str, lang: str) -> str:
        found = self.kokoro.tokenizer.phonemize(text, lang)
        if lang == "fr-fr":
            found = re.sub(r"\(en\)([^()]+)\(fr\)", lambda m: FRENCH.get(m[1].strip(), m[0]), found)
        if "(" in found:
            raise ValueError(f"Bộ phiên âm đổi sang tiếng khác, thêm từ này vào FRENCH: {text} -> {found}")
        return found

    def speak(self, text: str, voice: str, speed: float = 1.0) -> np.ndarray:
        if voice.startswith("z"):
            return trim(self.chinese(text, voice, speed))
        if voice not in UPMC:
            audio, rate = self.kokoro.create(self.phonemes(text, LANG[voice[0]]), voice=voice, speed=speed, is_phonemes=True)
            assert rate == RATE
            return trim(audio)
        return trim(self.french(text, UPMC[voice], speed))

    def chinese(self, text: str, voice: str, speed: float) -> np.ndarray:
        """Kokoro v1.1-zh, phiên âm bằng misaki (tự xử lý biến điệu và chữ nhiều âm)."""
        folder = self.root / "kokoro-zh"
        if self.zh is None:
            from misaki.zh import ZHG2P
            pairs = [line.rsplit(" ", 1) for line in (folder / "tokens.txt").read_text().split("\n") if line]
            self.zh = (
                ZHG2P(version="1.1"), {char or " ": int(number) for char, number in pairs}, np.load(folder / "voices.bin"),
                onnxruntime.InferenceSession(str(folder / "model.onnx"), self.options, providers=["CPUExecutionProvider"]))
        g2p, table, styles, session = self.zh
        ids = [table[char] for char in g2p(text)[0]]
        return session.run(None, {
            "input_ids": np.array([[0, *ids, 0]], dtype=np.int64),
            "style": styles[voice][len(ids)].reshape(1, 256).astype(np.float32), "speed": np.array([speed], dtype=np.float32),
        })[0].squeeze()

    def french(self, text: str, speaker: int, speed: float) -> np.ndarray:
        folder = self.root / "vits-piper-fr_FR-upmc-medium"
        if self.upmc is None:
            self.config = json.loads((folder / "fr_FR-upmc-medium.onnx.json").read_text())
            self.upmc = onnxruntime.InferenceSession(
                str(folder / "fr_FR-upmc-medium.onnx"), self.options, providers=["CPUExecutionProvider"])
        table = self.config["phoneme_id_map"]
        phonemes = unicodedata.normalize("NFD", self.phonemes(text, "fr-fr"))
        missing = {c for c in phonemes if c not in table}
        if missing:
            print("bỏ qua âm", missing, "trong:", text)
        ids = [*table["^"], *table["_"]]
        for char in phonemes:
            if char in table:
                ids += [*table[char], *table["_"]]
        ids += table["$"]
        scales = self.config["inference"]
        audio = self.upmc.run(None, {
            "input": np.array([ids], dtype=np.int64), "input_lengths": np.array([len(ids)], dtype=np.int64),
            "scales": np.array([scales["noise_scale"], scales["length_scale"] / speed, scales["noise_w"]], dtype=np.float32),
            "sid": np.array([speaker], dtype=np.int64),
        })[0].squeeze()
        rate = self.config["audio"]["sample_rate"]
        size = int(len(audio) * RATE / rate)
        return np.interp(np.linspace(0, len(audio) - 1, size), np.arange(len(audio)), audio).astype(np.float32)


def trim(audio: np.ndarray) -> np.ndarray:
    """Bỏ khoảng lặng hai đầu và đưa các giọng về cùng độ to."""
    loud = np.flatnonzero(np.abs(audio) > 0.01)
    if len(loud) == 0:
        return audio
    audio = audio[max(0, loud[0] - 480): loud[-1] + 1200]
    speech = audio[np.abs(audio) > 0.01]
    return np.clip(audio * (0.08 / np.sqrt(np.mean(speech**2))), -0.98, 0.98)


def sentences(text: str):
    """(vị trí bắt đầu, câu). Không cắt sau Mr. Mrs. Dr. St. hay số thập phân."""
    start = 0
    for match in re.finditer(r"(?<!\bMr)(?<!\bMrs)(?<!\bMs)(?<!\bDr)(?<!\bSt)(?<!\bM)[.!?…]+[\"'”’»]?\s+", text):
        yield start, text[start:match.end()].strip()
        start = match.end()
    if text[start:].strip():
        yield start, text[start:].strip()
