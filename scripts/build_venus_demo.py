import argparse
import math
import subprocess
import wave
from pathlib import Path
import numpy as np
import imageio_ffmpeg

WORKSPACE = Path(__file__).resolve().parent.parent
OUTPUT_DIR = WORKSPACE / "output"
VO_PATH = WORKSPACE / "assets" / "audio" / "planet_venus_voiceover_full.mp3"
FRAMES_DIR = OUTPUT_DIR / "frames_venus_demo"


def add_sfx(buf, sr, start_s, sig, gain=1.0, pan=0.0):
    i0 = int(start_s * sr)
    if i0 >= len(buf):
        return
    i1 = min(len(buf), i0 + len(sig))
    n = i1 - i0
    if n <= 0:
        return
    lg = gain * math.cos((pan + 1.0) * math.pi * 0.25)
    rg = gain * math.sin((pan + 1.0) * math.pi * 0.25)
    buf[i0:i1, 0] += sig[:n] * lg
    buf[i0:i1, 1] += sig[:n] * rg


def make_whoosh(sr, dur=0.40):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(144)
    smooth = np.convolve(rng.normal(0, 1, n), np.ones(18) / 18.0, mode="same")
    env = np.sin(np.pi * t / dur) ** 1.4
    sweep = np.sin(2 * np.pi * (170 + 290 * t / dur) * t) * 0.22
    return (smooth * 0.85 + sweep) * env


def make_party_horn(sr, dur=0.65):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    chord = (
        np.sin(2 * np.pi * 523.25 * t) * 0.45
        + np.sin(2 * np.pi * 659.25 * t) * 0.35
        + np.sin(2 * np.pi * 783.99 * t) * 0.30
    )
    env = np.minimum(1.0, t / 0.04) * np.exp(-t * 4.5)
    return chord * env


def make_pop(sr, freq=640.0, dur=0.14):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = freq * (1.0 + 0.55 * (t / dur))
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 24) * 0.60


def make_chime(sr, freq=880.0, dur=0.60):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    return (np.sin(2 * np.pi * freq * t) + 0.45 * np.sin(2 * np.pi * freq * 1.5 * t)) * np.exp(-t * 6.5) * 0.52


def generate_demo_sfx_bgm_wav(out_wav: Path, duration: float, sr: int = 44100):
    n = int(duration * sr)
    buf = np.zeros((n, 2), dtype=np.float32)

    # Warm cosmic celesta/marimba BGM bed across Act 1
    notes = [293.66, 369.99, 440.00, 587.33, 440.00, 392.00, 369.99, 329.63]
    step = 0.54
    for idx in range(int(duration / step)):
        start = idx * step
        fade = min(1.0, max(0.0, (duration - start) / 1.8))
        freq = notes[idx % len(notes)]
        nd = 0.38
        ns = int(sr * nd)
        tt = np.linspace(0, nd, ns, endpoint=False)
        tone = (np.sin(2 * np.pi * freq * tt) + 0.25 * np.sin(2 * np.pi * freq * 2 * tt)) * np.exp(-tt * 7.8)
        add_sfx(buf, sr, start, tone, gain=0.036 * fade, pan=-0.16 if idx % 2 == 0 else 0.16)

    # Festive birthday horn + confetti pops
    add_sfx(buf, sr, 0.90, make_party_horn(sr, 0.62), gain=0.14, pan=-0.15)
    add_sfx(buf, sr, 1.35, make_pop(sr, 720.0, 0.12), gain=0.13, pan=0.12)

    # Soft wall clock ticks across 3.5 - 7.5s
    for tk in np.arange(3.5, 7.6, 0.65):
        add_sfx(buf, sr, float(tk), make_pop(sr, 1280.0, 0.05), gain=0.06, pan=0.0)

    # Venus Globe Reveal Chime + Exit Whoosh
    add_sfx(buf, sr, 7.50, make_chime(sr, 880.0, 0.65), gain=0.14, pan=0.15)
    add_sfx(buf, sr, 11.20, make_chime(sr, 1174.6, 0.65), gain=0.14, pan=0.15)
    add_sfx(buf, sr, 15.90, make_whoosh(sr, 0.40), gain=0.20, pan=0.0)

    buf = np.clip(buf, -0.95, 0.95)
    pcm = (buf * 32767.0).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated {duration:.2f}s Venus demo SFX+BGM WAV: {out_wav}", flush=True)


def build_demo(duration: float, fps: int):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "venus_demo_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "venus_demo_audio_16s.m4a"
    out_mp4 = OUTPUT_DIR / "venus_demo_16s.mp4"

    generate_demo_sfx_bgm_wav(sfx_wav, duration)

    filter_complex = (
        f"[0:a]atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,aformat=sample_rates=44100:channel_layouts=stereo,volume=1.08[vo];"
        f"[1:a]atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,volume=0.85[sfx];"
        f"[vo][sfx]amix=inputs=2:duration=longest:dropout_transition=0:normalize=0,alimiter=limit=0.95[out]"
    )
    subprocess.run(
        [
            ff, "-y",
            "-i", str(VO_PATH),
            "-i", str(sfx_wav),
            "-filter_complex", filter_complex,
            "-map", "[out]",
            "-c:a", "aac", "-b:a", "192k", "-ar", "44100",
            str(mixed_m4a),
        ],
        check=True,
    )
    print(f"[Audio] Mixed demo audio ready: {mixed_m4a}", flush=True)

    subprocess.run(
        [
            ff, "-y",
            "-framerate", str(fps),
            "-i", str(FRAMES_DIR / "frame_%04d.jpg"),
            "-i", str(mixed_m4a),
            "-t", f"{duration:.3f}",
            "-c:v", "libx264",
            "-preset", "medium",
            "-crf", "18",
            "-pix_fmt", "yuv420p",
            "-c:a", "copy",
            "-movflags", "+faststart",
            str(out_mp4),
        ],
        check=True,
    )
    print(f"[Video] Exported Demo MP4: {out_mp4}", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--duration", type=float, default=16.14)
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()
    build_demo(args.duration, args.fps)
