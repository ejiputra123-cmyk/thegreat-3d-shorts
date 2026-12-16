import argparse
import math
import subprocess
import wave
from pathlib import Path
import numpy as np
import imageio_ffmpeg

WORKSPACE = Path(__file__).resolve().parent.parent
OUTPUT_DIR = WORKSPACE / "output"
VO_PATH = WORKSPACE / "assets" / "audio" / "madu_3000_tahun_voiceover_full.mp3"
FRAMES_DIR = OUTPUT_DIR / "frames_madu_full"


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


def make_stone_scrape(sr, dur=1.45):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(301)
    grit = np.convolve(rng.normal(0, 1, n), np.ones(24) / 24.0, mode="same")
    rumble = np.sin(2 * np.pi * 68 * t) * 0.28
    env = np.sin(np.pi * t / dur) ** 1.1
    return (grit * 0.85 + rumble) * env


def make_bee_buzz(sr, dur=8.0):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    sig = (np.sin(2 * np.pi * 175 * t) * 0.55 + np.sin(2 * np.pi * 350 * t) * 0.28) * (0.8 + 0.2 * np.sin(2 * np.pi * 6.5 * t))
    env = np.minimum(1.0, t / 0.5) * np.minimum(1.0, (dur - t) / 0.5)
    return sig * env


def make_plung(sr, dur=0.35):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = 220 * np.exp(-t * 14) + 120 + 240 * (t / dur)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 12) * 0.75


def make_slurp(sr, dur=1.2):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = 260 + 520 * (t / dur) ** 1.4
    mod = 0.65 + 0.35 * np.sin(2 * np.pi * 18 * t)
    env = np.sin(np.pi * t / dur)
    return np.sin(2 * np.pi * f * t) * mod * env * 0.55


def make_pop(sr, freq=620.0, dur=0.14):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = freq * (1.0 + 0.55 * (t / dur))
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 24) * 0.62


def make_chime(sr, freq=880.0, dur=0.60):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    tone = (np.sin(2 * np.pi * freq * t) + 0.45 * np.sin(2 * np.pi * freq * 1.5 * t)) * np.exp(-t * 6.5)
    return tone * 0.55


def make_water_shimmer(sr, dur=4.5):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(808)
    soft = np.convolve(rng.normal(0, 1, n), np.ones(22) / 22.0, mode="same") * 0.25
    env = np.minimum(1.0, t / 0.4) * np.minimum(1.0, (dur - t) / 0.4)
    return soft * env


def generate_full_sfx_bgm_wav(out_wav: Path, duration: float, sr: int = 44100):
    n = int(duration * sr)
    buf = np.zeros((n, 2), dtype=np.float32)

    # Warm mysterious-playful acoustic marimba BGM bed across full 89.30s
    notes = [293.66, 349.23, 440.00, 523.25, 440.00, 392.00, 349.23, 329.63]
    step = 0.52
    for idx in range(int(duration / step)):
        start = idx * step
        fade = min(1.0, max(0.0, (duration - start) / 2.4))
        freq = notes[idx % len(notes)]
        nd = 0.36
        ns = int(sr * nd)
        tt = np.linspace(0, nd, ns, endpoint=False)
        tone = (np.sin(2 * np.pi * freq * tt) + 0.25 * np.sin(2 * np.pi * freq * 2 * tt)) * np.exp(-tt * 8.5)
        add_sfx(buf, sr, start, tone, gain=0.036 * fade, pan=-0.16 if idx % 2 == 0 else 0.16)

    # --- ACT 1 (0.00 - 18.60s): Tomb Torches + Clay Lid Scrape + Kitchen Calendar ---
    rng = np.random.default_rng(612)
    tomb_n = int(11.7 * sr)
    crackle = (rng.random(tomb_n) > 0.9985).astype(np.float32) * rng.uniform(-0.8, 0.8, tomb_n)
    torch_hum = np.convolve(rng.normal(0, 1, tomb_n), np.ones(55) / 55.0, mode="same") * 0.045
    buf[:tomb_n, 0] += torch_hum + crackle * 0.13
    buf[:tomb_n, 1] += torch_hum + crackle * 0.13
    add_sfx(buf, sr, 1.70, make_stone_scrape(sr, 1.45), gain=0.20, pan=0.05)
    add_sfx(buf, sr, 4.10, make_chime(sr, 880.0, 0.60), gain=0.14, pan=0.0)
    add_sfx(buf, sr, 7.20, make_chime(sr, 1046.5, 0.65), gain=0.14, pan=-0.1)
    add_sfx(buf, sr, 11.55, make_whoosh(sr, 0.42), gain=0.22, pan=0.0)
    for ft in (12.15, 12.85, 13.55, 14.25, 14.95):
        add_sfx(buf, sr, ft, make_pop(sr, 420.0 + (ft - 12.0) * 60, 0.11), gain=0.11, pan=-0.2)
    add_sfx(buf, sr, 15.45, make_pop(sr, 680.0, 0.16), gain=0.14, pan=0.15)

    # --- ACT 2 (18.60 - 41.86s): Beehive Wing Buzz + Osmosis PLUNG! & Slurp ---
    add_sfx(buf, sr, 18.42, make_whoosh(sr, 0.40), gain=0.20, pan=0.0)
    add_sfx(buf, sr, 24.00, make_bee_buzz(sr, 9.8), gain=0.048, pan=0.0)
    add_sfx(buf, sr, 35.10, make_plung(sr, 0.36), gain=0.24, pan=0.0)
    add_sfx(buf, sr, 36.20, make_slurp(sr, 1.35), gain=0.18, pan=0.0)
    add_sfx(buf, sr, 38.40, make_pop(sr, 380.0, 0.18), gain=0.14, pan=0.0)

    # --- ACT 3 (41.86 - 57.20s): Acid Recoil + Scientist Bee Peroxide POP-POP! ---
    add_sfx(buf, sr, 41.68, make_whoosh(sr, 0.40), gain=0.20, pan=0.0)
    add_sfx(buf, sr, 44.10, make_pop(sr, 320.0, 0.18), gain=0.16, pan=0.15)
    add_sfx(buf, sr, 48.50, make_whoosh(sr, 0.36), gain=0.16, pan=0.0)
    add_sfx(buf, sr, 49.40, make_bee_buzz(sr, 6.2), gain=0.040, pan=-0.15)
    for pt in (50.8, 52.1, 52.9, 53.6, 54.4, 55.2):
        add_sfx(buf, sr, pt, make_pop(sr, 760.0 + (pt - 50.8) * 90, 0.13), gain=0.15, pan=0.15)
    add_sfx(buf, sr, 55.40, make_chime(sr, 1318.5, 0.55), gain=0.14, pan=0.1)

    # --- ACT 4 (57.20 - 74.98s): Tight Lid Click + Wet Spoon Drips + Warm Water Bath ---
    add_sfx(buf, sr, 57.02, make_whoosh(sr, 0.40), gain=0.20, pan=0.0)
    add_sfx(buf, sr, 59.50, make_pop(sr, 920.0, 0.12), gain=0.16, pan=-0.2)  # Tight lid click
    for dt in (61.8, 62.6, 63.4, 64.2):
        add_sfx(buf, sr, dt, make_pop(sr, 680.0, 0.11), gain=0.13, pan=0.2)  # Wet spoon drops
    add_sfx(buf, sr, 67.60, make_whoosh(sr, 0.36), gain=0.16, pan=0.0)
    add_sfx(buf, sr, 69.20, make_water_shimmer(sr, 5.2), gain=0.15, pan=0.0)
    add_sfx(buf, sr, 72.80, make_chime(sr, 1046.5, 0.60), gain=0.15, pan=0.0)

    # --- ACT 5 (74.98 - 89.30s): Golden-Hour Pyramids Finale Shimmer! ---
    add_sfx(buf, sr, 74.80, make_whoosh(sr, 0.40), gain=0.20, pan=0.0)
    add_sfx(buf, sr, 80.20, make_chime(sr, 880.0, 0.70), gain=0.14, pan=0.0)
    add_sfx(buf, sr, 84.50, make_chime(sr, 1174.6, 0.85), gain=0.16, pan=0.0)
    add_sfx(buf, sr, 85.10, make_bee_buzz(sr, 3.6), gain=0.032, pan=0.12)

    buf = np.clip(buf, -0.95, 0.95)
    pcm = (buf * 32767.0).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated full {duration:.2f}s Madu SFX+BGM WAV: {out_wav}", flush=True)


def build_full(duration: float, fps: int):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "madu_full_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "madu_full_audio_89s.m4a"
    out_mp4 = OUTPUT_DIR / "madu_asli_3000_tahun_final.mp4"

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
    print(f"[Video] Exported FINAL MP4: {out_mp4}", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--duration", type=float, default=89.30)
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()
    build_full(args.duration, args.fps)
