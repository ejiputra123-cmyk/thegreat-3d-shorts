import argparse
import math
import subprocess
import wave
from pathlib import Path
import numpy as np
import imageio_ffmpeg

WORKSPACE = Path(__file__).resolve().parent.parent
OUTPUT_DIR = WORKSPACE / "output"
VO_PATH = WORKSPACE / "assets" / "audio" / "ban_hitam_voiceover_full.mp3"
FRAMES_DIR = OUTPUT_DIR / "frames_ban_hitam_full"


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


def make_whoosh(sr, dur=0.42):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(77)
    smooth = np.convolve(rng.normal(0, 1, n), np.ones(18) / 18.0, mode="same")
    env = np.sin(np.pi * t / dur) ** 1.4
    sweep = np.sin(2 * np.pi * (160 + 280 * t / dur) * t) * 0.22
    return (smooth * 0.85 + sweep) * env


def make_splash(sr, dur=0.55):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(108)
    filtered = np.convolve(rng.normal(0, 1, n), np.ones(10) / 10.0, mode="same")
    env = np.exp(-t * 7.5) * (1 - np.exp(-t * 60))
    bubble = np.sin(2 * np.pi * (240 + 180 * np.exp(-t * 10)) * t) * 0.35 * np.exp(-t * 11)
    return (filtered * 0.8 + bubble) * env


def make_stamp(sr, dur=0.28):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    thud = np.sin(2 * np.pi * (115 * np.exp(-t * 18) + 45) * t) * np.exp(-t * 18)
    rng = np.random.default_rng(202)
    slap = rng.normal(0, 1, n) * np.exp(-t * 42) * 0.38
    return thud + slap


def make_pop_dor(sr, dur=0.40):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    boom = np.sin(2 * np.pi * (150 * np.exp(-t * 22) + 42) * t) * np.exp(-t * 12)
    rng = np.random.default_rng(305)
    burst = rng.normal(0, 1, n) * np.exp(-t * 24) * 0.55
    hiss = np.convolve(rng.normal(0, 1, n), np.ones(8) / 8.0, mode="same") * np.exp(-t * 7) * 0.28
    return boom + burst + hiss


def make_drip(sr, freq=740.0, dur=0.14):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = freq * (1.0 + 0.65 * (t / dur))
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 26) * 0.60


def make_ting(sr, freq=1320.0, dur=0.45):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    tone = (np.sin(2 * np.pi * freq * t) + 0.45 * np.sin(2 * np.pi * freq * 2.02 * t)) * np.exp(-t * 7.5)
    return tone * 0.55


def make_hum(sr, dur, base_hz=85.0):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    sig = (np.sin(2 * np.pi * base_hz * t) * 0.6 + np.sin(2 * np.pi * base_hz * 2.0 * t) * 0.25)
    env = np.minimum(1.0, t / 0.35) * np.minimum(1.0, (dur - t) / 0.35)
    return sig * env


def make_sparks(sr, dur=3.5):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(444)
    crackle = (rng.random(n) > 0.996).astype(np.float32) * rng.uniform(-1, 1, n)
    grind = np.convolve(rng.normal(0, 1, n), np.ones(14) / 14.0, mode="same") * 0.22
    env = np.minimum(1.0, t / 0.3) * np.minimum(1.0, (dur - t) / 0.3)
    return (grind + crackle * 1.4) * env


def generate_full_sfx_bgm_wav(out_wav: Path, duration: float, sr: int = 44100):
    n = int(duration * sr)
    buf = np.zeros((n, 2), dtype=np.float32)

    # Light playful acoustic marimba BGM bed across full 88.70s (gently fades out at end)
    notes = [261.63, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66, 349.23]
    step = 0.50
    for idx in range(int(duration / step)):
        start = idx * step
        fade = min(1.0, max(0.0, (duration - start) / 2.2))
        freq = notes[idx % len(notes)]
        nd = 0.34
        ns = int(sr * nd)
        tt = np.linspace(0, nd, ns, endpoint=False)
        tone = (np.sin(2 * np.pi * freq * tt) + 0.25 * np.sin(2 * np.pi * freq * 2 * tt)) * np.exp(-tt * 9.5)
        add_sfx(buf, sr, start, tone, gain=0.040 * fade, pan=-0.16 if idx % 2 == 0 else 0.16)

    # --- ACT 1 (0.00 - 19.40s) ---
    rng = np.random.default_rng(515)
    amb_n = int(14.3 * sr)
    rumble = np.convolve(rng.normal(0, 1, amb_n), np.ones(65) / 65.0, mode="same")
    amb_env = np.minimum(1.0, np.linspace(0, 14.3, amb_n) / 0.6) * np.minimum(1.0, (14.3 - np.linspace(0, 14.3, amb_n)) / 0.4)
    buf[:amb_n, 0] += rumble * amb_env * 0.050
    buf[:amb_n, 1] += rumble * amb_env * 0.050
    add_sfx(buf, sr, 2.35, make_whoosh(sr, 0.55), gain=0.08, pan=-0.25)
    add_sfx(buf, sr, 5.40, make_whoosh(sr, 0.50), gain=0.08, pan=0.25)
    add_sfx(buf, sr, 10.85, make_drip(sr, 480.0), gain=0.14, pan=0.1)
    add_sfx(buf, sr, 11.30, make_splash(sr, 0.55), gain=0.20, pan=-0.05)
    add_sfx(buf, sr, 13.25, make_stamp(sr, 0.30), gain=0.28, pan=0.0)
    add_sfx(buf, sr, 14.15, make_whoosh(sr, 0.45), gain=0.22, pan=0.0)
    add_sfx(buf, sr, 14.60, make_hum(sr, 4.6, 62.0), gain=0.045, pan=0.0)

    # --- ACT 2 (19.40 - 36.68s): Latex drips + Rocky road crack & POP DOR! ---
    add_sfx(buf, sr, 19.22, make_whoosh(sr, 0.40), gain=0.20, pan=0.0)
    for dt in (20.15, 21.05, 21.95, 22.80):
        add_sfx(buf, sr, dt, make_drip(sr, 760.0), gain=0.16, pan=0.08)
    add_sfx(buf, sr, 23.32, make_whoosh(sr, 0.38), gain=0.20, pan=0.0)
    add_sfx(buf, sr, 24.00, make_hum(sr, 10.5, 68.0), gain=0.042, pan=0.0)
    add_sfx(buf, sr, 31.30, make_stamp(sr, 0.22), gain=0.18, pan=0.1)  # Cracks!
    add_sfx(buf, sr, 34.93, make_pop_dor(sr, 0.45), gain=0.34, pan=0.05)  # Tire POP DOR!

    # --- ACT 3 (36.68 - 51.60s): Factory Mixer + Carbon Pour + Abrasion Sparks ---
    add_sfx(buf, sr, 36.50, make_whoosh(sr, 0.40), gain=0.20, pan=0.0)
    add_sfx(buf, sr, 37.00, make_hum(sr, 7.2, 92.0), gain=0.060, pan=0.0)
    add_sfx(buf, sr, 38.60, make_sparks(sr, 4.4), gain=0.09, pan=0.1)  # Powder pour rustle
    add_sfx(buf, sr, 42.90, make_ting(sr, 880.0, 0.35), gain=0.15, pan=0.0)
    add_sfx(buf, sr, 44.38, make_whoosh(sr, 0.38), gain=0.20, pan=0.0)
    add_sfx(buf, sr, 45.20, make_sparks(sr, 5.8), gain=0.12, pan=-0.1)  # Asphalt abrasion sparks
    add_sfx(buf, sr, 48.20, make_ting(sr, 1046.5, 0.38), gain=0.14, pan=0.18)

    # --- ACT 4 (51.60 - 65.22s): Thermal Dyno Cool Hiss + UV Shield TING! ---
    add_sfx(buf, sr, 51.42, make_whoosh(sr, 0.40), gain=0.20, pan=0.0)
    add_sfx(buf, sr, 52.00, make_hum(sr, 6.6, 118.0), gain=0.052, pan=0.0)
    add_sfx(buf, sr, 55.20, make_whoosh(sr, 0.85), gain=0.12, pan=0.0)  # Cooling hiss
    add_sfx(buf, sr, 58.78, make_whoosh(sr, 0.38), gain=0.20, pan=0.0)
    add_sfx(buf, sr, 60.80, make_stamp(sr, 0.20), gain=0.14, pan=-0.25)  # White tire UV crack
    add_sfx(buf, sr, 62.10, make_ting(sr, 1480.0, 0.48), gain=0.20, pan=0.25)  # UV Shield TING!
    add_sfx(buf, sr, 63.80, make_ting(sr, 1568.0, 0.42), gain=0.16, pan=0.25)

    # --- ACT 5 (65.22 - 77.56s): Showroom Conveyor + Neon Scuff + Happy Pick ---
    add_sfx(buf, sr, 65.04, make_whoosh(sr, 0.40), gain=0.20, pan=0.0)
    add_sfx(buf, sr, 65.60, make_hum(sr, 4.8, 76.0), gain=0.042, pan=-0.1)
    add_sfx(buf, sr, 72.10, make_sparks(sr, 2.8), gain=0.09, pan=0.15)
    add_sfx(buf, sr, 75.20, make_ting(sr, 987.8, 0.32), gain=0.15, pan=-0.15)

    # --- ACT 6 (77.56 - 88.70s): Golden-Hour Highway Cruise + Zirah Karbon Shimmer! ---
    add_sfx(buf, sr, 77.38, make_whoosh(sr, 0.42), gain=0.22, pan=0.0)
    add_sfx(buf, sr, 77.90, make_hum(sr, 10.2, 82.0), gain=0.048, pan=0.0)
    add_sfx(buf, sr, 83.20, make_ting(sr, 1174.6, 0.65), gain=0.18, pan=0.0)
    add_sfx(buf, sr, 83.55, make_ting(sr, 1568.0, 0.70), gain=0.15, pan=0.15)

    buf = np.clip(buf, -0.95, 0.95)
    pcm = (buf * 32767.0).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated full {duration:.2f}s SFX+BGM WAV: {out_wav}", flush=True)


def build_full(duration: float, fps: int):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "ban_hitam_full_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "ban_hitam_full_audio_89s.m4a"
    out_mp4 = OUTPUT_DIR / "kenapa_ban_hitam_final.mp4"

    generate_full_sfx_bgm_wav(sfx_wav, duration)

    # Mix ORIGINAL ElevenLabs VO + procedural SFX/BGM (VO clearly dominant, apad for calm 0.51s hold)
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
    parser.add_argument("--duration", type=float, default=88.70)
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()
    build_full(args.duration, args.fps)
