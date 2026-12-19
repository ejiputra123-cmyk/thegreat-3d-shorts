import argparse
import json
import subprocess
import sys
import types
from pathlib import Path

import imageio_ffmpeg
import numpy as np

# Allow faster-whisper to run on Python 3.15+ without requiring PyAV (av) or onnxruntime
# since we decode audio directly to 16kHz float32 PCM via imageio_ffmpeg.
for _opt_mod in ("av", "onnxruntime"):
    if _opt_mod not in sys.modules:
        try:
            __import__(_opt_mod)
        except ImportError:
            sys.modules[_opt_mod] = types.ModuleType(_opt_mod)

from faster_whisper import WhisperModel  # noqa: E402


def decode_audio_16k_mono(audio_path: Path) -> np.ndarray:
    """Decode any MP3/WAV/M4A audio file to 16kHz mono float32 NumPy array via imageio_ffmpeg."""
    ffmpeg_exe = imageio_ffmpeg.get_ffmpeg_exe()
    cmd = [
        ffmpeg_exe,
        "-nostdin",
        "-threads", "0",
        "-i", str(audio_path),
        "-f", "f32le",
        "-acodec", "pcm_f32le",
        "-ac", "1",
        "-ar", "16000",
        "-",
    ]
    proc = subprocess.run(cmd, capture_output=True, check=True)
    audio = np.frombuffer(proc.stdout, dtype=np.float32).copy()
    return audio


def align(audio_path: Path, out_json: Path, model_size: str = "small", language: str = "id"):
    if not audio_path.exists():
        raise FileNotFoundError(f"Audio file not found: {audio_path}")

    print(f"[Align] Decoding audio to 16kHz mono PCM: {audio_path}", flush=True)
    audio_np = decode_audio_16k_mono(audio_path)
    duration_s = len(audio_np) / 16000.0

    print(f"[Align] Loading faster-whisper model '{model_size}' (CPU/int8)...", flush=True)
    model = WhisperModel(model_size, device="cpu", compute_type="int8")

    print(f"[Align] Running word-level alignment ({duration_s:.2f}s)...", flush=True)
    segments, info = model.transcribe(
        audio_np,
        language=language,
        word_timestamps=True,
        vad_filter=False,
        beam_size=5,
    )

    words = []
    segment_list = []
    for seg in segments:
        segment_list.append({
            "start": round(float(seg.start), 3),
            "end": round(float(seg.end), 3),
            "text": seg.text.strip(),
        })
        for w in seg.words or []:
            text = w.word.strip()
            if not text:
                continue
            words.append({
                "word": text,
                "start": round(float(w.start), 3),
                "end": round(float(w.end), 3),
            })

    payload = {
        "audio": audio_path.name,
        "language": info.language,
        "duration": round(float(duration_s), 3),
        "word_count": len(words),
        "segments": segment_list,
        "words": words,
    }
    out_json.parent.mkdir(parents=True, exist_ok=True)
    out_json.write_text(json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        f"[Align] Saved {len(words)} words across {len(segment_list)} segments "
        f"({duration_s:.2f}s) -> {out_json}",
        flush=True,
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Word-level audio alignment via faster-whisper + imageio_ffmpeg")
    parser.add_argument("audio", type=Path, help="Path to input audio file (MP3/WAV)")
    parser.add_argument("--out", type=Path, required=True, help="Path to output JSON file")
    parser.add_argument("--model", default="small", help="Whisper model size (tiny, base, small, medium)")
    parser.add_argument("--language", default="id", help="Spoken language code (default: id)")
    args = parser.parse_args()
    align(args.audio, args.out, args.model, args.language)
