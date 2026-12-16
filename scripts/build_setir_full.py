import argparse
import math
import subprocess
import wave
from pathlib import Path
import numpy as np
import imageio_ffmpeg

WORKSPACE = Path(__file__).resolve().parent.parent
OUTPUT_DIR = WORKSPACE / "output"
VO_PATH = WORKSPACE / "assets" / "audio" / "setir_kiri_voiceover_full.mp3"
FRAMES_DIR = OUTPUT_DIR / "frames_setir_full"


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


def make_whoosh(sr, dur=0.34):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(1301)
    smooth = np.convolve(rng.normal(0, 1, n), np.ones(18) / 18.0, mode="same")
    env = np.sin(np.pi * t / dur) ** 1.4
    sweep = np.sin(2 * np.pi * (155 + 260 * t / dur) * t) * 0.18
    return (smooth * 0.85 + sweep) * env


def make_pop(sr, freq=520.0, dur=0.14):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = freq * (1.0 + 0.45 * t / dur)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 24) * 0.55


def make_chime(sr, freq=880.0, dur=0.65):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    return (np.sin(2 * np.pi * freq * t) + 0.36 * np.sin(2 * np.pi * freq * 1.5 * t)) * np.exp(-t * 5.8) * 0.45


def make_engine_hum(sr, dur=5.0, base_hz=74.0):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(1302)
    hum = (
        np.sin(2 * np.pi * base_hz * t) * 0.34
        + np.sin(2 * np.pi * base_hz * 2.0 * t) * 0.18
        + np.sin(2 * np.pi * base_hz * 3.0 * t) * 0.08
    )
    road_noise = np.convolve(rng.normal(0, 1, n), np.ones(45) / 45.0, mode="same") * 0.25
    env = np.minimum(1.0, t / 0.45) * np.minimum(1.0, (dur - t) / 0.55)
    return (hum + road_noise) * env * 0.42


def make_hoof_tap(sr, pitch=220.0, dur=0.065):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(int(pitch * 10))
    clop = np.sin(2 * np.pi * pitch * t) * np.exp(-t * 55) * 0.60
    grit = np.convolve(rng.normal(0, 1, n), np.ones(6) / 6.0, mode="same") * np.exp(-t * 70) * 0.35
    return clop + grit


def make_whip_crack(sr, dur=0.22):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(1309)
    # Soft swoosh then crisp restrained snap
    swoosh = np.convolve(rng.normal(0, 1, n), np.ones(12) / 12.0, mode="same") * np.exp(-((t - 0.08) ** 2) / 0.002) * 0.45
    snap_t = np.maximum(0.0, t - 0.13)
    snap = rng.normal(0, 1, n) * (t >= 0.13) * np.exp(-snap_t * 95) * 0.55
    return swoosh + snap


def make_wagon_rumble(sr, dur=8.0):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(1311)
    gravel = np.convolve(rng.normal(0, 1, n), np.ones(36) / 36.0, mode="same") * 0.42
    creak = np.sin(2 * np.pi * (145 + 18 * np.sin(2 * np.pi * 1.1 * t)) * t) * (0.5 + 0.5 * np.sin(2 * np.pi * 1.6 * t)) * 0.10
    env = np.minimum(1.0, t / 0.5) * np.minimum(1.0, (dur - t) / 0.6)
    return (gravel + creak) * env * 0.40


def make_wood_thud(sr, dur=0.10):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    return np.sin(2 * np.pi * 145 * t) * np.exp(-t * 36) * 0.65


def generate_full_sfx_bgm_wav(out_wav: Path, duration: float, sr: int = 44100):
    n = int(duration * sr)
    buf = np.zeros((n, 2), dtype=np.float32)

    # Gentle warm acoustic pluck/marimba bed (very subtle so narration stays 100% crisp)
    notes = [293.66, 369.99, 440.00, 587.33, 440.00, 369.99, 329.63, 293.66]
    step = 0.52
    for idx in range(int(duration / step)):
        start = idx * step
        fade = min(1.0, max(0.0, (duration - start) / 2.2))
        freq = notes[idx % len(notes)]
        nd = 0.34
        ns = int(sr * nd)
        tt = np.linspace(0, nd, ns, endpoint=False)
        tone = (np.sin(2 * np.pi * freq * tt) + 0.18 * np.sin(2 * np.pi * freq * 2 * tt)) * np.exp(-tt * 8.6)
        add_sfx(buf, sr, start, tone, gain=0.026 * fade, pan=-0.15 if idx % 2 == 0 else 0.15)

    # BABAK 1 (0.00 - 12.74s): Gentle traffic engine hum, '?' pop/chime, whip-pan whoosh
    add_sfx(buf, sr, 0.15, make_engine_hum(sr, 9.8, 72.0), gain=0.14, pan=0.0)
    add_sfx(buf, sr, 5.45, make_pop(sr, 540.0), gain=0.16, pan=0.15)
    add_sfx(buf, sr, 10.28, make_pop(sr, 640.0), gain=0.18, pan=0.0)
    add_sfx(buf, sr, 10.42, make_chime(sr, 784.0, 0.48), gain=0.14, pan=0.0)
    add_sfx(buf, sr, 12.48, make_whoosh(sr, 0.34), gain=0.22, pan=0.0)

    # BABAK 2 (12.74 - 33.00s): Soft medieval horse hooves clip-clop + sword glint chime + whip-pan
    t_hoof = 13.30
    k = 0
    while t_hoof < 28.80:
        pitch = 205.0 if k % 2 == 0 else 255.0
        add_sfx(buf, sr, t_hoof, make_hoof_tap(sr, pitch), gain=0.12, pan=-0.18 if k % 2 == 0 else 0.18)
        t_hoof += 0.24 if k % 2 == 0 else 0.38
        k += 1
    add_sfx(buf, sr, 24.40, make_chime(sr, 1174.66, 0.45), gain=0.14, pan=0.10)
    add_sfx(buf, sr, 29.60, make_pop(sr, 520.0), gain=0.14, pan=0.0)
    add_sfx(buf, sr, 32.78, make_whoosh(sr, 0.34), gain=0.22, pan=0.0)

    # BABAK 3 (33.00 - 50.82s): Wooden wagon wheel rumble + horse hooves + coachman whip cracks + whip-pan
    add_sfx(buf, sr, 33.30, make_wagon_rumble(sr, 17.0), gain=0.15, pan=-0.1)
    t_hoof = 33.80
    k = 0
    while t_hoof < 50.20:
        pitch = 190.0 if k % 2 == 0 else 235.0
        add_sfx(buf, sr, t_hoof, make_hoof_tap(sr, pitch), gain=0.09, pan=-0.15)
        t_hoof += 0.26 if k % 2 == 0 else 0.36
        k += 1
    add_sfx(buf, sr, 44.35, make_whip_crack(sr), gain=0.22, pan=-0.1)
    add_sfx(buf, sr, 45.65, make_whip_crack(sr), gain=0.18, pan=-0.1)
    add_sfx(buf, sr, 50.60, make_whoosh(sr, 0.34), gain=0.22, pan=0.0)

    # BABAK 4 (50.82 - 55.66s): Napoleon map pawn thuds + Belanda banner pop + whip-pan
    add_sfx(buf, sr, 51.60, make_wood_thud(sr), gain=0.20, pan=-0.1)
    add_sfx(buf, sr, 52.80, make_wood_thud(sr), gain=0.18, pan=0.05)
    add_sfx(buf, sr, 54.15, make_pop(sr, 580.0), gain=0.20, pan=0.15)
    add_sfx(buf, sr, 54.45, make_chime(sr, 880.0, 0.45), gain=0.14, pan=0.15)
    add_sfx(buf, sr, 55.44, make_whoosh(sr, 0.34), gain=0.22, pan=0.0)

    # BABAK 5 (55.66 - 75.94s): Colonial carriage hooves + British flag pop + Modern traffic & budget sign pop + whip-pan
    t_hoof = 56.30
    k = 0
    while t_hoof < 68.80:
        pitch = 210.0 if k % 2 == 0 else 260.0
        add_sfx(buf, sr, t_hoof, make_hoof_tap(sr, pitch), gain=0.10, pan=-0.12)
        t_hoof += 0.28 if k % 2 == 0 else 0.40
        k += 1
    add_sfx(buf, sr, 69.15, make_pop(sr, 600.0), gain=0.18, pan=0.1)
    add_sfx(buf, sr, 72.10, make_engine_hum(sr, 3.6, 80.0), gain=0.12, pan=0.0)
    add_sfx(buf, sr, 72.80, make_pop(sr, 520.0), gain=0.16, pan=-0.1)
    add_sfx(buf, sr, 75.72, make_whoosh(sr, 0.34), gain=0.22, pan=0.0)

    # BABAK 6 (75.94 - 84.00s): Smooth modern car cruise hum + warm golden heritage chimes!
    add_sfx(buf, sr, 76.10, make_engine_hum(sr, 7.6, 68.0), gain=0.13, pan=0.1)
    add_sfx(buf, sr, 78.80, make_chime(sr, 880.0, 0.80), gain=0.16, pan=-0.15)
    add_sfx(buf, sr, 81.45, make_chime(sr, 1174.66, 0.95), gain=0.18, pan=0.0)

    buf = np.clip(buf, -0.95, 0.95)
    pcm = (buf * 32767.0).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated full {duration:.2f}s Setir Kiri SFX+BGM WAV: {out_wav}", flush=True)


def build_full(duration: float, fps: int):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "setir_kiri_full_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "setir_kiri_full_audio_84s.m4a"
    out_mp4 = OUTPUT_DIR / "kenapa_indonesia_menyetir_di_kiri_final.mp4"

    generate_full_sfx_bgm_wav(sfx_wav, duration)

    filter_complex = (
        f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,apad=whole_dur={duration:.3f},volume=1.10[vo];"
        f"[1:a]atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,volume=0.78[sfx];"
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
    parser.add_argument("--duration", type=float, default=84.00)
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()
    build_full(args.duration, args.fps)
