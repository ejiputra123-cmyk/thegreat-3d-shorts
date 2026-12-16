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
FRAMES_DIR = OUTPUT_DIR / "frames_madu_demo"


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


def make_chime(sr, freq=880.0, dur=0.55):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    tone = (np.sin(2 * np.pi * freq * t) + 0.45 * np.sin(2 * np.pi * freq * 1.5 * t)) * np.exp(-t * 6.5)
    return tone * 0.55


def make_pop(sr, freq=520.0, dur=0.14):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = freq * (1.0 + 0.45 * (t / dur))
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 25) * 0.6


def generate_sfx_bgm_wav(out_wav: Path, duration: float, sr: int = 44100):
    n = int(duration * sr)
    buf = np.zeros((n, 2), dtype=np.float32)

    # Warm mysterious-playful acoustic marimba BGM bed
    notes = [293.66, 349.23, 440.00, 523.25, 440.00, 392.00, 349.23, 329.63]
    step = 0.52
    for idx in range(int(duration / step)):
        start = idx * step
        freq = notes[idx % len(notes)]
        nd = 0.36
        ns = int(sr * nd)
        tt = np.linspace(0, nd, ns, endpoint=False)
        tone = (np.sin(2 * np.pi * freq * tt) + 0.25 * np.sin(2 * np.pi * freq * 2 * tt)) * np.exp(-tt * 8.5)
        add_sfx(buf, sr, start, tone, gain=0.038, pan=-0.16 if idx % 2 == 0 else 0.16)

    # Tomb crackling warm torch ambience (0.0s - 11.6s)
    rng = np.random.default_rng(612)
    tomb_n = int(min(11.7, duration) * sr)
    crackle = (rng.random(tomb_n) > 0.9985).astype(np.float32) * rng.uniform(-0.8, 0.8, tomb_n)
    torch_hum = np.convolve(rng.normal(0, 1, tomb_n), np.ones(55) / 55.0, mode="same") * 0.048
    buf[:tomb_n, 0] += torch_hum + crackle * 0.14
    buf[:tomb_n, 1] += torch_hum + crackle * 0.14

    # Clay jar lid stone scrape open (1.7s) + golden honey reveal shimmer (4.2s & 7.4s)
    add_sfx(buf, sr, 1.70, make_stone_scrape(sr, 1.45), gain=0.20, pan=0.05)
    add_sfx(buf, sr, 4.10, make_chime(sr, 880.0, 0.60), gain=0.14, pan=0.0)
    add_sfx(buf, sr, 7.20, make_chime(sr, 1046.5, 0.65), gain=0.14, pan=-0.1)

    # Whip-pan to Modern Kitchen (11.55s)
    add_sfx(buf, sr, 11.55, make_whoosh(sr, 0.42), gain=0.22, pan=0.0)

    # Desk calendar flip ticks & mold pops (12.1s .. 15.2s) + curious "?" pop (15.4s)
    for ft in (12.15, 12.85, 13.55, 14.25, 14.95):
        add_sfx(buf, sr, ft, make_pop(sr, 420.0 + (ft - 12.0) * 60, 0.11), gain=0.12, pan=-0.2)
    add_sfx(buf, sr, 15.45, make_pop(sr, 680.0, 0.16), gain=0.15, pan=0.15)
    add_sfx(buf, sr, 16.50, make_chime(sr, 1174.6, 0.45), gain=0.12, pan=0.2)

    buf = np.clip(buf, -0.95, 0.95)
    pcm = (buf * 32767.0).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated {duration:.2f}s Madu SFX+BGM WAV: {out_wav}", flush=True)


def build_demo(duration: float, fps: int):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "madu_demo_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "madu_demo_audio_18s.m4a"
    out_mp4 = OUTPUT_DIR / "madu_demo_18s.mp4"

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
    parser.add_argument("--duration", type=float, default=18.60)
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()
    build_demo(args.duration, args.fps)
