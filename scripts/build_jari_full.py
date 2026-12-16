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
FRAMES_DIR = OUTPUT_DIR / "frames_jari_full"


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
    rng = np.random.default_rng(91)
    smooth = np.convolve(rng.normal(0, 1, n), np.ones(18) / 18.0, mode="same")
    env = np.sin(np.pi * t / dur) ** 1.4
    sweep = np.sin(2 * np.pi * (170 + 290 * t / dur) * t) * 0.22
    return (smooth * 0.85 + sweep) * env


def make_pop(sr, freq=620.0, dur=0.14):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = freq * (1.0 + 0.55 * (t / dur))
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 24) * 0.62


def make_stamp_thud(sr, dur=0.38):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    thud = np.sin(2 * np.pi * (145 * np.exp(-t * 14) + 52) * t) * np.exp(-t * 11)
    rng = np.random.default_rng(202)
    slap = np.convolve(rng.normal(0, 1, n), np.ones(10) / 10.0, mode="same") * np.exp(-t * 26) * 0.55
    return thud * 0.8 + slap


def make_zap(sr, dur=0.42):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = 420 + 980 * np.sin(2 * np.pi * 12 * t) * np.exp(-t * 4)
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 6.5) * 0.55


def make_squish(sr, dur=0.85):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = 340 - 180 * (t / dur)
    mod = 0.7 + 0.3 * np.sin(2 * np.pi * 14 * t)
    return np.sin(2 * np.pi * f * t) * mod * np.sin(np.pi * t / dur) * 0.52


def make_water_bed(sr, dur=4.5):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(707)
    soft = np.convolve(rng.normal(0, 1, n), np.ones(26) / 26.0, mode="same") * 0.22
    env = np.minimum(1.0, t / 0.4) * np.minimum(1.0, (dur - t) / 0.4)
    return soft * env


def make_tire_wash(sr, dur=5.0):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(404)
    hiss = np.convolve(rng.normal(0, 1, n), np.ones(14) / 14.0, mode="same") * 0.20
    hum = np.sin(2 * np.pi * 128 * t) * 0.08
    env = np.minimum(1.0, t / 0.4) * np.minimum(1.0, (dur - t) / 0.4)
    return (hiss + hum) * env


def make_kling_plung(sr, dur=0.42):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    kling = np.sin(2 * np.pi * 1480 * t) * np.exp(-t * 18) * 0.45
    t2 = np.maximum(0.0, t - 0.12)
    plung = np.where(t >= 0.12, np.sin(2 * np.pi * (240 + 280 * t2) * t2) * np.exp(-t2 * 14) * 0.65, 0.0)
    return kling + plung


def make_chime(sr, freq=880.0, dur=0.58):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    return (np.sin(2 * np.pi * freq * t) + 0.45 * np.sin(2 * np.pi * freq * 1.5 * t)) * np.exp(-t * 6.5) * 0.52


def generate_full_sfx_bgm_wav(out_wav: Path, duration: float, sr: int = 44100):
    n = int(duration * sr)
    buf = np.zeros((n, 2), dtype=np.float32)

    # Playful clean marimba-pluck BGM across full 84.50s
    notes = [329.63, 392.00, 440.00, 523.25, 440.00, 392.00, 349.23, 329.63]
    step = 0.50
    for idx in range(int(duration / step)):
        start = idx * step
        fade = min(1.0, max(0.0, (duration - start) / 2.4))
        freq = notes[idx % len(notes)]
        nd = 0.34
        ns = int(sr * nd)
        tt = np.linspace(0, nd, ns, endpoint=False)
        tone = (np.sin(2 * np.pi * freq * tt) + 0.22 * np.sin(2 * np.pi * freq * 2 * tt)) * np.exp(-tt * 8.5)
        add_sfx(buf, sr, start, tone, gain=0.036 * fade, pan=-0.16 if idx % 2 == 0 else 0.16)

    # ACT 1 (0.00 - 14.00s): Bath Bubbles + Sponge Swell + SALAH BESAR! Stamp + Whip-pan
    add_sfx(buf, sr, 0.20, make_water_bed(sr, 5.2), gain=0.14, pan=0.0)
    for bt in (1.2, 2.5, 4.1, 6.8, 7.6, 8.4, 9.2, 10.1):
        add_sfx(buf, sr, bt, make_pop(sr, 520 + (bt * 38) % 240, 0.12), gain=0.13, pan=0.2 if bt > 6 else -0.2)
    add_sfx(buf, sr, 11.44, make_stamp_thud(sr, 0.40), gain=0.26, pan=0.2)
    add_sfx(buf, sr, 13.78, make_whoosh(sr, 0.40), gain=0.22, pan=0.0)

    # ACT 2 (14.00 - 28.86s): Lab Chime + Brain Control Lever & Electric Nerve ZAP!
    add_sfx(buf, sr, 17.60, make_chime(sr, 880.0, 0.55), gain=0.14, pan=-0.1)
    add_sfx(buf, sr, 21.46, make_whoosh(sr, 0.40), gain=0.22, pan=0.0)
    add_sfx(buf, sr, 25.55, make_pop(sr, 740.0, 0.14), gain=0.16, pan=0.1)
    add_sfx(buf, sr, 25.95, make_zap(sr, 0.45), gain=0.18, pan=0.15)
    add_sfx(buf, sr, 27.10, make_zap(sr, 0.35), gain=0.14, pan=0.20)
    add_sfx(buf, sr, 28.64, make_whoosh(sr, 0.40), gain=0.22, pan=0.0)

    # ACT 3 (28.86 - 45.82s): Nerve Zap + Vessel Constriction & Tissue Squish
    add_sfx(buf, sr, 32.85, make_zap(sr, 0.42), gain=0.16, pan=0.0)
    add_sfx(buf, sr, 34.40, make_squish(sr, 0.90), gain=0.18, pan=0.0)
    add_sfx(buf, sr, 38.20, make_squish(sr, 1.15), gain=0.18, pan=0.0)
    add_sfx(buf, sr, 42.10, make_chime(sr, 1046.5, 0.52), gain=0.12, pan=0.0)
    add_sfx(buf, sr, 45.60, make_whoosh(sr, 0.40), gain=0.22, pan=0.0)

    # ACT 4 (45.82 - 61.50s): Rain Tire Wet Asphalt + Wet Stone Grip Squeeze & Lift
    add_sfx(buf, sr, 46.50, make_tire_wash(sr, 6.2), gain=0.14, pan=0.18)
    add_sfx(buf, sr, 53.18, make_whoosh(sr, 0.36), gain=0.18, pan=0.0)
    for dt in (55.9, 56.35, 56.8, 57.25):
        add_sfx(buf, sr, dt, make_pop(sr, 660.0 + (dt - 55.9) * 80, 0.11), gain=0.13, pan=0.0)
    add_sfx(buf, sr, 57.50, make_chime(sr, 987.77, 0.55), gain=0.15, pan=0.0)
    add_sfx(buf, sr, 61.28, make_whoosh(sr, 0.40), gain=0.22, pan=0.0)

    # ACT 5 (61.50 - 72.42s): Stopwatch Ticks + Marble KLING-PLUNG! + Towel Brush & Chime
    for tk in np.arange(61.8, 68.3, 0.50):
        add_sfx(buf, sr, float(tk), make_pop(sr, 1280.0, 0.05), gain=0.07, pan=0.0)
    for mp in (62.4, 63.6, 64.8, 66.0, 67.2):
        add_sfx(buf, sr, mp, make_kling_plung(sr, 0.42), gain=0.17, pan=0.22)
    add_sfx(buf, sr, 68.34, make_whoosh(sr, 0.36), gain=0.18, pan=0.0)
    add_sfx(buf, sr, 69.00, make_water_bed(sr, 1.4), gain=0.10, pan=-0.1)
    add_sfx(buf, sr, 70.60, make_chime(sr, 1046.5, 0.52), gain=0.14, pan=0.1)
    add_sfx(buf, sr, 72.20, make_whoosh(sr, 0.40), gain=0.22, pan=0.0)

    # ACT 6 (72.42 - 84.50s): Poolside Sunset Water + Final Anti-Selip Sparkle Chime
    add_sfx(buf, sr, 73.00, make_water_bed(sr, 7.5), gain=0.10, pan=0.0)
    add_sfx(buf, sr, 77.20, make_chime(sr, 880.0, 0.65), gain=0.14, pan=-0.1)
    add_sfx(buf, sr, 81.20, make_chime(sr, 1174.6, 0.85), gain=0.16, pan=0.0)

    buf = np.clip(buf, -0.95, 0.95)
    pcm = (buf * 32767.0).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated full {duration:.2f}s Jari SFX+BGM WAV: {out_wav}", flush=True)


def build_full(duration: float, fps: int):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "jari_keriput_full_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "jari_keriput_full_audio_84s.m4a"
    out_mp4 = OUTPUT_DIR / "kenapa_jari_keriput_final.mp4"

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
    parser.add_argument("--duration", type=float, default=84.50)
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()
    build_full(args.duration, args.fps)
