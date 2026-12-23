# Tạo giọng đọc

Chạy trên máy lập trình khi thêm hoặc sửa đề nghe; web chỉ phát file đã tạo. Không cần khóa API.

```bash
pip install kokoro-onnx soundfile sherpa-onnx
```

Tải về một thư mục, ví dụ `models/`:
- `model.onnx` (bản int8) và `voices.bin` từ [kokoro-onnx, model-files-v1.0](https://github.com/thewh1teagle/kokoro-onnx/releases).
- `vits-piper-fr_FR-upmc-medium` và `sherpa-onnx-whisper-small` từ [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx/releases).

```bash
python scripts/audio/make.py models content/listening/l1
```

```bash
python scripts/audio/check.py models content/listening/l1
```

`make.py` ghi `public/audio/<id>-<phần>.mp3` và `<id>.audio.json` (giờ của từng câu). `check.py` cho máy nghe lại chỗ chứa đáp án và in ra câu nào máy không nghe thấy đáp án, để đọc lại hoặc thêm `say`.

Câu ngắn (thẻ từ, bài học, ví dụ ngữ pháp, câu giám khảo hỏi) dùng script riêng. Script bỏ qua câu đã có file và xóa file không còn dùng:

```bash
python scripts/audio/say.py models
```

Bộ phiên âm hay coi vài từ Pháp (“dos”, “week-end”) là tiếng Anh. Script dừng và báo từ đó; thêm cách đọc vào `FRENCH` trong `voices.py` rồi chạy lại.

Giấy phép: Kokoro theo Apache 2.0. Giọng `fr_pierre` và `fr_jessica` lấy từ [dữ liệu UPMC](https://github.com/marytts/upmc-pierre-data), CC BY-SA 4.0.
