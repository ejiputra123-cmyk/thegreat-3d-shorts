import argparse
import math
import subprocess
import wave
from pathlib import Path
import numpy as np
import imageio_ffmpeg

WORKSPACE = Path(__file__).resolve().parent.parent
OUTPUT_DIR = WORKSPACE / "output"
VO_PATH = WORKSPACE / "assets" / "audio" / "uang_kertas_voiceover_full.mp3"
FRAMES_DIR = OUTPUT_DIR / "frames_uang_full"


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
    rng = np.random.default_rng(212)
    smooth = np.convolve(rng.normal(0, 1, n), np.ones(18) / 18.0, mode="same")
    env = np.sin(np.pi * t / dur) ** 1.4
    sweep = np.sin(2 * np.pi * (150 + 270 * t / dur) * t) * 0.20
    return (smooth * 0.85 + sweep) * env


def make_washer_slosh(sr, dur=4.8):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(301)
    water = np.convolve(rng.normal(0, 1, n), np.ones(24) / 24.0, mode="same")
    motor = np.sin(2 * np.pi * 88 * t) * 0.14 + np.sin(2 * np.pi * 176 * t) * 0.06
    rhythm = 0.55 + 0.45 * np.sin(2 * np.pi * 2.1 * t)
    env = np.minimum(1.0, t / 0.35) * np.minimum(1.0, (dur - t) / 0.45)
    return (water * 0.48 * rhythm + motor) * env


def make_pop(sr, freq=520.0, dur=0.14):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = freq * (1.0 + 0.45 * t / dur)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 24) * 0.55


def make_water_drop(sr, dur=0.16):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = 420.0 + 680.0 * (t / dur) ** 1.2
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 22) * 0.52


def make_paper_rustle(sr, dur=0.45):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(404)
    crisp = np.convolve(rng.normal(0, 1, n), np.ones(5) / 5.0, mode="same")
    env = np.sin(np.pi * t / dur) ** 1.3
    return crisp * env * 0.36


def make_mech_click(sr, dur=0.06):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(509)
    tap = np.sin(2 * np.pi * 920 * t) * np.exp(-t * 65) * 0.55
    noise = rng.normal(0, 1, n) * np.exp(-t * 80) * 0.25
    return tap + noise


def make_uv_hum(sr, dur=3.7):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    hum = (
        np.sin(2 * np.pi * 120 * t) * 0.22
        + np.sin(2 * np.pi * 240 * t) * 0.14
        + np.sin(2 * np.pi * 480 * t) * 0.06
    )
    shimmer = 0.85 + 0.15 * np.sin(2 * np.pi * 5.0 * t)
    env = np.minimum(1.0, t / 0.25) * np.minimum(1.0, (dur - t) / 0.35)
    return hum * shimmer * env


def make_chime(sr, freq=880.0, dur=0.60):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    return (np.sin(2 * np.pi * freq * t) + 0.38 * np.sin(2 * np.pi * freq * 1.5 * t)) * np.exp(-t * 6.2) * 0.45


def generate_full_sfx_bgm_wav(out_wav: Path, duration: float, sr: int = 44100):
    n = int(duration * sr)
    buf = np.zeros((n, 2), dtype=np.float32)

    # Gentle warm acoustic marimba/pluck BGM bed (restrained so voiceover stays 100% clear)
    notes = [293.66, 369.99, 440.00, 587.33, 440.00, 369.99, 329.63, 293.66]
    step = 0.52
    for idx in range(int(duration / step)):
        start = idx * step
        fade = min(1.0, max(0.0, (duration - start) / 2.2))
        # Duck BGM slightly during dramatic UV beat (71.6 - 75.5s)
        uv_duck = 0.45 if 71.5 <= start <= 75.6 else 1.0
        freq = notes[idx % len(notes)]
        nd = 0.34
        ns = int(sr * nd)
        tt = np.linspace(0, nd, ns, endpoint=False)
        tone = (np.sin(2 * np.pi * freq * tt) + 0.20 * np.sin(2 * np.pi * freq * 2 * tt)) * np.exp(-tt * 8.4)
        add_sfx(buf, sr, start, tone, gain=0.032 * fade * uv_duck, pan=-0.16 if idx % 2 == 0 else 0.16)

    # BABAK 1 (0.00 - 13.30s): Washing machine slosh, door click, pulp drip, ? pop, whip-pan
    add_sfx(buf, sr, 0.20, make_washer_slosh(sr, 4.7), gain=0.14, pan=-0.2)
    add_sfx(buf, sr, 5.25, make_mech_click(sr, 0.08), gain=0.26, pan=-0.15)
    add_sfx(buf, sr, 8.20, make_water_drop(sr), gain=0.18, pan=0.25)
    add_sfx(buf, sr, 10.25, make_pop(sr, 620.0), gain=0.18, pan=-0.2)
    add_sfx(buf, sr, 12.15, make_chime(sr, 784.0, 0.48), gain=0.16, pan=0.15)
    add_sfx(buf, sr, 13.08, make_whoosh(sr, 0.38), gain=0.22, pan=0.0)

    # BABAK 2 (13.30 - 32.88s): Lab water drops on wood fibers + wet tear rustle + whip-pan
    add_sfx(buf, sr, 26.90, make_water_drop(sr), gain=0.20, pan=0.1)
    add_sfx(buf, sr, 28.10, make_water_drop(sr), gain=0.18, pan=-0.05)
    add_sfx(buf, sr, 30.40, make_paper_rustle(sr, 0.65), gain=0.22, pan=0.05)
    add_sfx(buf, sr, 32.66, make_whoosh(sr, 0.38), gain=0.22, pan=0.0)

    # BABAK 3 (32.88 - 49.20s): Lightbulb "aha" pop/chime + weave flex + whip-pan
    add_sfx(buf, sr, 35.70, make_pop(sr, 540.0), gain=0.16, pan=-0.1)
    add_sfx(buf, sr, 39.20, make_chime(sr, 987.77, 0.55), gain=0.17, pan=-0.15)
    add_sfx(buf, sr, 48.98, make_whoosh(sr, 0.38), gain=0.22, pan=0.0)

    # BABAK 4 (49.20 - 56.55s): Bouncing water drops + rhythmic mechanical folding clicks + 4.000x bell
    add_sfx(buf, sr, 49.85, make_water_drop(sr), gain=0.18, pan=-0.1)
    add_sfx(buf, sr, 50.95, make_water_drop(sr), gain=0.18, pan=0.1)
    for k in range(11):
        add_sfx(buf, sr, 52.10 + k * 0.28, make_mech_click(sr, 0.05), gain=0.16, pan=-0.08)
    add_sfx(buf, sr, 55.35, make_chime(sr, 1046.5, 0.55), gain=0.18, pan=0.0)
    add_sfx(buf, sr, 56.34, make_whoosh(sr, 0.38), gain=0.22, pan=0.0)

    # BABAK 5 (56.55 - 75.60s): Lightbox switch, thread glint, intaglio rustle, UV hum + whip-pan
    add_sfx(buf, sr, 63.40, make_mech_click(sr, 0.07), gain=0.24, pan=-0.15)
    add_sfx(buf, sr, 66.75, make_chime(sr, 1174.66, 0.42), gain=0.15, pan=0.0)
    add_sfx(buf, sr, 69.35, make_paper_rustle(sr, 0.80), gain=0.20, pan=0.15)
    add_sfx(buf, sr, 71.65, make_mech_click(sr, 0.08), gain=0.24, pan=0.0)
    add_sfx(buf, sr, 71.75, make_uv_hum(sr, 3.60), gain=0.20, pan=0.0)
    add_sfx(buf, sr, 75.38, make_whoosh(sr, 0.38), gain=0.22, pan=0.0)

    # BABAK 6 (75.60 - 86.00s): Warm golden finale chimes
    add_sfx(buf, sr, 76.10, make_pop(sr, 480.0), gain=0.14, pan=0.0)
    add_sfx(buf, sr, 80.35, make_chime(sr, 880.0, 0.72), gain=0.16, pan=0.0)
    add_sfx(buf, sr, 84.55, make_chime(sr, 1174.66, 0.90), gain=0.17, pan=0.0)

    buf = np.clip(buf, -0.95, 0.95)
    pcm = (buf * 32767.0).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated full {duration:.2f}s Uang Kertas SFX+BGM WAV: {out_wav}", flush=True)


def build_full(duration: float, fps: int):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "uang_kertas_full_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "uang_kertas_full_audio_86s.m4a"
    out_mp4 = OUTPUT_DIR / "kenapa_uang_kertas_bukan_kertas_biasa_final.mp4"

    generate_full_sfx_bgm_wav(sfx_wav, duration)

    filter_complex = (
        f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,apad=whole_dur={duration:.3f},volume=1.08[vo];"
        f"[1:a]atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,volume=0.82[sfx];"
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
    parser.add_argument("--duration", type=float, default=86.00)
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()
    build_full(args.duration, args.fps)
