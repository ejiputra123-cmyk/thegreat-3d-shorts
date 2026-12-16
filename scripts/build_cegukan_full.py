import argparse
import math
import subprocess
import wave
from pathlib import Path
import numpy as np
import imageio_ffmpeg

WORKSPACE = Path(__file__).resolve().parent.parent
OUTPUT_DIR = WORKSPACE / "output"
VO_PATH = WORKSPACE / "assets" / "audio" / "cegukan_voiceover_full.mp3"
FRAMES_DIR = OUTPUT_DIR / "frames_cegukan_full"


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


def make_whoosh(sr, dur=0.38):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(141)
    smooth = np.convolve(rng.normal(0, 1, n), np.ones(18) / 18.0, mode="same")
    env = np.sin(np.pi * t / dur) ** 1.4
    sweep = np.sin(2 * np.pi * (165 + 290 * t / dur) * t) * 0.20
    return (smooth * 0.82 + sweep) * env


def make_pop(sr, freq=520.0, dur=0.14):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = freq * (1.0 + 0.85 * np.exp(-t * 28.0))
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 26.0) * 0.65


def make_soda_fizz(sr, dur=1.8):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(202)
    noise = rng.normal(0, 1, n)
    # High-pass-ish crisp sparkle by subtracting smoothed noise
    low = np.convolve(noise, np.ones(7) / 7.0, mode="same")
    fizz = (noise - low) * 0.28
    env = np.minimum(1.0, t / 0.25) * np.minimum(1.0, (dur - t) / 0.35)
    return fizz * env


def make_nerve_zap(sr, dur=0.28):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(303)
    crackle = (rng.normal(0, 1, n) * (np.sin(2 * np.pi * 65 * t) > 0)) * 0.25
    buzz = np.sin(2 * np.pi * (380 + 180 * np.sin(2 * np.pi * 24 * t)) * t) * 0.32
    env = np.exp(-t * 9.5)
    return (crackle + buzz) * env


def make_air_rush(sr, dur=0.75):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(404)
    air = np.convolve(rng.normal(0, 1, n), np.ones(10) / 10.0, mode="same") * 0.55
    env = np.sin(np.pi * t / dur) ** 1.1
    return air * env


def make_valve_slam(sr, dur=0.22):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    thud = np.sin(2 * np.pi * (145 * np.exp(-t * 14) + 48) * t) * np.exp(-t * 22) * 0.85
    rng = np.random.default_rng(505)
    clap = np.convolve(rng.normal(0, 1, n), np.ones(12) / 12.0, mode="same") * np.exp(-t * 32) * 0.42
    return thud + clap


def make_lever_click(sr, dur=0.14):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    clack = np.sin(2 * np.pi * 880 * t) * np.exp(-t * 48) * 0.55
    thunk = np.sin(2 * np.pi * 165 * t) * np.exp(-t * 28) * 0.45
    return clack + thunk


def make_timer_tick(sr, dur=0.06):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    return np.sin(2 * np.pi * 1450 * t) * np.exp(-t * 85) * 0.40


def make_paper_rustle(sr, dur=0.65):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(707)
    raw = rng.normal(0, 1, n)
    band = np.convolve(raw, np.ones(4) / 4.0, mode="same") - np.convolve(raw, np.ones(16) / 16.0, mode="same")
    env = np.sin(np.pi * t / dur) ** 1.2
    return band * 0.45 * env


def make_chime(sr, freq=880.0, dur=0.60):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    return (np.sin(2 * np.pi * freq * t) + 0.38 * np.sin(2 * np.pi * freq * 1.5 * t)) * np.exp(-t * 6.2) * 0.44


def generate_full_sfx_bgm_wav(out_wav: Path, duration: float, sr: int = 44100):
    n = int(duration * sr)
    buf = np.zeros((n, 2), dtype=np.float32)

    # Light, warm marimba/kalimba background bed (very restrained so narration stays front & center!)
    notes = [293.66, 369.99, 440.00, 587.33, 440.00, 369.99, 329.63, 293.66]
    step = 0.52
    for idx in range(int(duration / step)):
        start = idx * step
        fade = min(1.0, max(0.0, (duration - start) / 2.5))
        freq = notes[idx % len(notes)]
        nd = 0.34
        ns = int(sr * nd)
        tt = np.linspace(0, nd, ns, endpoint=False)
        tone = (np.sin(2 * np.pi * freq * tt) + 0.18 * np.sin(2 * np.pi * freq * 2 * tt)) * np.exp(-tt * 8.4)
        add_sfx(buf, sr, start, tone, gain=0.028 * fade, pan=-0.16 if idx % 2 == 0 else 0.16)

    # BABAK 1 (0.00 - 13.05s): Soda fizz, HIK! comic pop, "?" pops, whip-pan
    add_sfx(buf, sr, 2.10, make_soda_fizz(sr, 1.85), gain=0.14, pan=-0.1)
    add_sfx(buf, sr, 4.10, make_pop(sr, 620.0, 0.15), gain=0.22, pan=-0.15)
    add_sfx(buf, sr, 4.38, make_pop(sr, 520.0, 0.12), gain=0.16, pan=0.20)
    add_sfx(buf, sr, 9.48, make_pop(sr, 580.0, 0.12), gain=0.15, pan=-0.10)
    add_sfx(buf, sr, 12.82, make_whoosh(sr, 0.38), gain=0.20, pan=0.0)

    # BABAK 2 (13.05 - 24.40s): Anatomy lab gentle chime & whip-pan
    add_sfx(buf, sr, 13.35, make_chime(sr, 784.0, 0.45), gain=0.11, pan=0.10)
    add_sfx(buf, sr, 24.18, make_whoosh(sr, 0.38), gain=0.20, pan=0.0)

    # BABAK 3 (24.40 - 50.85s): Soda fizz, nerve zap sparks, fast air rush, vocal door soft slams, HIK! pop
    add_sfx(buf, sr, 28.05, make_soda_fizz(sr, 2.2), gain=0.13, pan=0.0)
    add_sfx(buf, sr, 30.85, make_nerve_zap(sr, 0.30), gain=0.18, pan=0.15)
    add_sfx(buf, sr, 32.50, make_nerve_zap(sr, 0.25), gain=0.14, pan=0.15)
    add_sfx(buf, sr, 35.10, make_air_rush(sr, 0.85), gain=0.17, pan=0.0)
    add_sfx(buf, sr, 38.60, make_air_rush(sr, 0.80), gain=0.16, pan=0.0)
    add_sfx(buf, sr, 41.68, make_valve_slam(sr, 0.24), gain=0.26, pan=0.0)
    add_sfx(buf, sr, 44.15, make_valve_slam(sr, 0.22), gain=0.22, pan=0.0)
    add_sfx(buf, sr, 48.28, make_valve_slam(sr, 0.22), gain=0.22, pan=0.0)
    add_sfx(buf, sr, 49.52, make_pop(sr, 640.0, 0.14), gain=0.18, pan=0.10)
    add_sfx(buf, sr, 50.64, make_whoosh(sr, 0.38), gain=0.20, pan=0.0)

    # BABAK 4 (50.85 - 62.24s): Brain HQ console lever clicks & emerald reset chime
    add_sfx(buf, sr, 54.90, make_lever_click(sr), gain=0.18, pan=-0.20)
    add_sfx(buf, sr, 59.88, make_lever_click(sr), gain=0.22, pan=0.20)
    add_sfx(buf, sr, 60.55, make_chime(sr, 987.77, 0.65), gain=0.16, pan=0.0)
    add_sfx(buf, sr, 62.02, make_whoosh(sr, 0.38), gain=0.20, pan=0.0)

    # BABAK 5 (62.24 - 81.07s): Stopwatch ticks, cool water chime, paper bag rustles
    for tk in [63.1, 63.7, 64.3, 64.9, 65.5]:
        add_sfx(buf, sr, tk, make_timer_tick(sr), gain=0.16, pan=0.22)
    add_sfx(buf, sr, 69.95, make_chime(sr, 880.0, 0.45), gain=0.12, pan=-0.10)
    add_sfx(buf, sr, 76.85, make_paper_rustle(sr, 0.65), gain=0.16, pan=0.05)
    add_sfx(buf, sr, 78.25, make_paper_rustle(sr, 0.65), gain=0.15, pan=0.05)
    add_sfx(buf, sr, 80.86, make_whoosh(sr, 0.38), gain=0.20, pan=0.0)

    # BABAK 6 (81.07 - 93.00s): Calm green dome pop & sparkle finale chime
    add_sfx(buf, sr, 87.05, make_pop(sr, 560.0, 0.14), gain=0.16, pan=0.0)
    add_sfx(buf, sr, 90.85, make_chime(sr, 1046.50, 0.90), gain=0.16, pan=0.0)

    buf = np.clip(buf, -0.95, 0.95)
    pcm = (buf * 32767.0).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated full {duration:.2f}s Cegukan SFX+BGM WAV: {out_wav}", flush=True)


def build_full(duration: float, fps: int):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "cegukan_full_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "cegukan_full_audio_93s.m4a"
    out_mp4 = OUTPUT_DIR / "kenapa_kita_cegukan_final.mp4"

    generate_full_sfx_bgm_wav(sfx_wav, duration)

    # Mix 100% verbatim official MP3 (louder & crystal clear) + balanced SFX/BGM bed
    filter_complex = (
        f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,apad=whole_dur={duration:.3f},volume=1.10[vo];"
        f"[1:a]atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,volume=0.80[sfx];"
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
    parser.add_argument("--duration", type=float, default=93.00)
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()
    build_full(args.duration, args.fps)
