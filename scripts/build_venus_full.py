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
FRAMES_DIR = OUTPUT_DIR / "frames_venus_full"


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
    sweep = np.sin(2 * np.pi * (160 + 280 * t / dur) * t) * 0.22
    return (smooth * 0.85 + sweep) * env


def make_confetti_pop(sr, freq=580.0, dur=0.22):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    pop = np.sin(2 * np.pi * (freq * (1.0 + 0.6 * t / dur)) * t) * np.exp(-t * 18) * 0.55
    rng = np.random.default_rng(209)
    crisp = np.convolve(rng.normal(0, 1, n), np.ones(8) / 8.0, mode="same") * np.exp(-t * 22) * 0.35
    return pop + crisp


def make_clock_tick(sr, dur=0.08):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    return np.sin(2 * np.pi * 1450 * t) * np.exp(-t * 55) * 0.45


def make_orrery_whir(sr, dur=9.0):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    hum = np.sin(2 * np.pi * 110 * t) * 0.14 + np.sin(2 * np.pi * 220 * t) * 0.08
    pulse = 0.72 + 0.28 * np.sin(2 * np.pi * 3.2 * t)
    env = np.minimum(1.0, t / 0.5) * np.minimum(1.0, (dur - t) / 0.5)
    return hum * pulse * env


def make_venus_wind(sr, dur=5.2):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(519)
    wind = np.convolve(rng.normal(0, 1, n), np.ones(36) / 36.0, mode="same") * 0.26
    swell = 0.65 + 0.35 * np.sin(2 * np.pi * 0.35 * t)
    env = np.minimum(1.0, t / 0.4) * np.minimum(1.0, (dur - t) / 0.4)
    return wind * swell * env


def make_cosmic_boom(sr, dur=1.40):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    sub = np.sin(2 * np.pi * (88 * np.exp(-t * 1.4) + 28) * t) * np.exp(-t * 2.4) * 0.85
    rng = np.random.default_rng(777)
    rumble = np.convolve(rng.normal(0, 1, n), np.ones(26) / 26.0, mode="same") * np.exp(-t * 3.0) * 0.45
    return sub + rumble


def make_brake_hiss(sr, dur=4.5):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(642)
    hiss = np.convolve(rng.normal(0, 1, n), np.ones(14) / 14.0, mode="same") * 0.14
    tone = np.sin(2 * np.pi * (380 - 190 * (t / dur)) * t) * 0.08
    env = np.minimum(1.0, t / 0.4) * np.minimum(1.0, (dur - t) / 0.6)
    return (hiss + tone) * env


def make_chime(sr, freq=880.0, dur=0.65):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    return (np.sin(2 * np.pi * freq * t) + 0.42 * np.sin(2 * np.pi * freq * 1.5 * t)) * np.exp(-t * 6.0) * 0.50


def generate_full_sfx_bgm_wav(out_wav: Path, duration: float, sr: int = 44100):
    n = int(duration * sr)
    buf = np.zeros((n, 2), dtype=np.float32)

    # Warm cosmic marimba/celesta BGM across full 86.70s
    notes = [293.66, 369.99, 440.00, 587.33, 440.00, 369.99, 329.63, 293.66]
    step = 0.52
    for idx in range(int(duration / step)):
        start = idx * step
        fade = min(1.0, max(0.0, (duration - start) / 2.5))
        freq = notes[idx % len(notes)]
        nd = 0.36
        ns = int(sr * nd)
        tt = np.linspace(0, nd, ns, endpoint=False)
        tone = (np.sin(2 * np.pi * freq * tt) + 0.20 * np.sin(2 * np.pi * freq * 2 * tt)) * np.exp(-tt * 7.8)
        add_sfx(buf, sr, start, tone, gain=0.036 * fade, pan=-0.16 if idx % 2 == 0 else 0.16)

    # ACT 1 (0.00 - 16.14s): Birthday confetti + wall clock ticks + Venus plaque reveal
    add_sfx(buf, sr, 0.85, make_confetti_pop(sr, 560.0, 0.24), gain=0.18, pan=-0.1)
    add_sfx(buf, sr, 1.35, make_confetti_pop(sr, 720.0, 0.22), gain=0.14, pan=0.1)
    for ct in (3.4, 4.2, 5.0, 5.8, 6.6):
        add_sfx(buf, sr, ct, make_clock_tick(sr), gain=0.12, pan=-0.15)
    add_sfx(buf, sr, 7.45, make_chime(sr, 880.0, 0.55), gain=0.14, pan=0.15)
    add_sfx(buf, sr, 15.92, make_whoosh(sr, 0.40), gain=0.22, pan=0.0)

    # ACT 2 (16.14 - 43.56s): Brass Orrery gears hum + Earth vs Venus spin/orbit cues
    add_sfx(buf, sr, 16.35, make_orrery_whir(sr, 26.5), gain=0.14, pan=0.0)
    for gt in range(18, 42, 2):
        add_sfx(buf, sr, float(gt), make_clock_tick(sr), gain=0.10, pan=0.12)
    add_sfx(buf, sr, 25.95, make_chime(sr, 784.0, 0.50), gain=0.14, pan=0.1)
    add_sfx(buf, sr, 29.25, make_chime(sr, 523.25, 0.55), gain=0.14, pan=-0.1)
    add_sfx(buf, sr, 36.55, make_chime(sr, 659.25, 0.65), gain=0.14, pan=0.0)
    add_sfx(buf, sr, 43.34, make_whoosh(sr, 0.40), gain=0.22, pan=0.0)

    # ACT 3 (43.56 - 54.40s): Dual spin arrows + Venus surface deep wind & sunrise chime
    add_sfx(buf, sr, 44.90, make_confetti_pop(sr, 480.0, 0.20), gain=0.14, pan=0.15)
    add_sfx(buf, sr, 48.82, make_whoosh(sr, 0.40), gain=0.22, pan=0.0)
    add_sfx(buf, sr, 49.15, make_venus_wind(sr, 5.0), gain=0.18, pan=0.0)
    add_sfx(buf, sr, 51.10, make_chime(sr, 987.77, 0.70), gain=0.15, pan=-0.2)
    add_sfx(buf, sr, 54.18, make_whoosh(sr, 0.40), gain=0.22, pan=0.0)

    # ACT 4 (54.40 - 74.06s): Cosmic Impact BOOM (59.10s) + 90x Atmosphere Brake Hiss
    add_sfx(buf, sr, 59.05, make_cosmic_boom(sr, 1.45), gain=0.34, pan=0.0)
    add_sfx(buf, sr, 65.10, make_brake_hiss(sr, 7.6), gain=0.16, pan=0.05)
    add_sfx(buf, sr, 73.84, make_whoosh(sr, 0.40), gain=0.22, pan=0.0)

    # ACT 5 (74.06 - 86.70s): Golden-hour Office clock & grateful Earth Globe finale
    for ct in (74.8, 75.8, 76.8):
        add_sfx(buf, sr, ct, make_clock_tick(sr), gain=0.10, pan=-0.1)
    add_sfx(buf, sr, 78.40, make_chime(sr, 880.0, 0.72), gain=0.16, pan=0.1)
    add_sfx(buf, sr, 83.40, make_chime(sr, 1174.66, 0.90), gain=0.16, pan=0.0)

    buf = np.clip(buf, -0.95, 0.95)
    pcm = (buf * 32767.0).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated full {duration:.2f}s Venus SFX+BGM WAV: {out_wav}", flush=True)


def build_full(duration: float, fps: int):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "venus_full_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "venus_full_audio_86s.m4a"
    out_mp4 = OUTPUT_DIR / "planet_venus_hari_lebih_lama_final.mp4"

    generate_full_sfx_bgm_wav(sfx_wav, duration)

    filter_complex = (
        f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,apad=whole_dur={duration:.3f},volume=1.08[vo];"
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
    print(f"[Audio] Mixed full audio ready: {mixed_m4a}", flush=True)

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
    print(f"[Video] Exported Final MP4: {out_mp4}", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--duration", type=float, default=86.70)
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()
    build_full(args.duration, args.fps)
