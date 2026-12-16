import argparse
import math
import subprocess
import wave
from pathlib import Path
import numpy as np
import imageio_ffmpeg

WORKSPACE = Path(__file__).resolve().parent.parent
OUTPUT_DIR = WORKSPACE / "output"
VO_PATH = WORKSPACE / "assets" / "audio" / "jari_keriput_voiceover_full.mp3"
FRAMES_DIR = OUTPUT_DIR / "frames_jari_keriput_demo"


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
    rng = np.random.default_rng(77)
    smooth = np.convolve(rng.normal(0, 1, n), np.ones(18) / 18.0, mode="same")
    env = np.sin(np.pi * t / dur) ** 1.4
    sweep = np.sin(2 * np.pi * (160 + 280 * t / dur) * t) * 0.22
    return (smooth * 0.85 + sweep) * env


def make_pop(sr, freq=580.0, dur=0.14):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = freq * (1.0 + 0.50 * (t / dur))
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 25) * 0.6


def make_squish(sr, dur=0.85):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(404)
    wet = np.convolve(rng.normal(0, 1, n), np.ones(14) / 14.0, mode="same") * 0.45
    sweep = np.sin(2 * np.pi * (180 + 240 * np.sin(np.pi * t / dur)) * t) * 0.35
    env = np.sin(np.pi * t / dur)
    return (wet + sweep) * env


def make_stamp(sr, dur=0.32):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    thud = np.sin(2 * np.pi * (120 * np.exp(-t * 18) + 46) * t) * np.exp(-t * 17)
    rng = np.random.default_rng(202)
    slap = rng.normal(0, 1, n) * np.exp(-t * 42) * 0.38
    return thud + slap


def make_splash(sr, dur=0.48):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(108)
    filtered = np.convolve(rng.normal(0, 1, n), np.ones(10) / 10.0, mode="same")
    env = np.exp(-t * 8.0) * (1 - np.exp(-t * 60))
    bubble = np.sin(2 * np.pi * (280 + 180 * np.exp(-t * 12)) * t) * 0.32 * np.exp(-t * 12)
    return (filtered * 0.78 + bubble) * env


def generate_sfx_bgm_wav(out_wav: Path, duration: float, sr: int = 44100):
    n = int(duration * sr)
    buf = np.zeros((n, 2), dtype=np.float32)

    # Light playful marimba BGM bed
    notes = [261.63, 329.63, 392.00, 493.88, 392.00, 329.63, 293.66, 349.23]
    step = 0.50
    for idx in range(int(duration / step)):
        start = idx * step
        freq = notes[idx % len(notes)]
        nd = 0.34
        ns = int(sr * nd)
        tt = np.linspace(0, nd, ns, endpoint=False)
        tone = (np.sin(2 * np.pi * freq * tt) + 0.25 * np.sin(2 * np.pi * freq * 2 * tt)) * np.exp(-tt * 9.0)
        add_sfx(buf, sr, start, tone, gain=0.040, pan=-0.16 if idx % 2 == 0 else 0.16)

    # Gentle bathroom warm water ripple ambience
    rng = np.random.default_rng(912)
    amb = np.convolve(rng.normal(0, 1, n), np.ones(45) / 45.0, mode="same") * 0.036
    buf[:, 0] += amb
    buf[:, 1] += amb

    # Bubble pops while soaking
    for bt in (1.1, 2.4, 3.8, 5.1):
        add_sfx(buf, sr, bt, make_pop(sr, 640.0 + bt * 30, 0.12), gain=0.11, pan=-0.15)

    # Sponge soaking & swelling (6.5s - 10.6s)
    add_sfx(buf, sr, 6.60, make_squish(sr, 1.25), gain=0.14, pan=0.2)
    add_sfx(buf, sr, 8.20, make_pop(sr, 520.0, 0.14), gain=0.12, pan=0.2)
    add_sfx(buf, sr, 9.40, make_squish(sr, 1.15), gain=0.14, pan=0.2)

    # Red Wood Stamp SLAM ("SALAH BESAR!") + water splash at 11.42s!
    add_sfx(buf, sr, 11.42, make_stamp(sr, 0.32), gain=0.30, pan=0.15)
    add_sfx(buf, sr, 11.45, make_splash(sr, 0.48), gain=0.20, pan=0.15)

    # Whip-pan whoosh out (13.72s)
    add_sfx(buf, sr, 13.72, make_whoosh(sr, 0.30), gain=0.22, pan=0.0)

    buf = np.clip(buf, -0.95, 0.95)
    pcm = (buf * 32767.0).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated {duration:.2f}s Jari SFX+BGM WAV: {out_wav}", flush=True)


def build_demo(duration: float, fps: int):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "jari_keriput_demo_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "jari_keriput_demo_audio_14s.m4a"
    out_mp4 = OUTPUT_DIR / "jari_keriput_demo_14s.mp4"

    generate_sfx_bgm_wav(sfx_wav, duration)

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
            "-c:v", "libx264",
            "-preset", "medium",
            "-crf", "18",
            "-pix_fmt", "yuv420p",
            "-c:a", "copy",
            "-movflags", "+faststart",
            "-shortest",
            str(out_mp4),
        ],
        check=True,
    )
    print(f"[Video] Exported Demo MP4: {out_mp4}", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--duration", type=float, default=14.00)
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()
    build_demo(args.duration, args.fps)
