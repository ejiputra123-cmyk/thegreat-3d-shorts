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
FRAMES_DIR = OUTPUT_DIR / "frames_ban_hitam_demo"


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


def make_whoosh(sr, dur=0.45):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(77)
    noise = rng.normal(0, 1, n)
    # Simple moving-average smoothing for soft air whoosh
    kernel = np.ones(18) / 18.0
    smooth = np.convolve(noise, kernel, mode="same")
    env = np.sin(np.pi * t / dur) ** 1.4
    sweep = np.sin(2 * np.pi * (160 + 280 * t / dur) * t) * 0.22
    return (smooth * 0.85 + sweep) * env


def make_splash(sr, dur=0.55):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(108)
    noise = rng.normal(0, 1, n)
    k = np.ones(10) / 10.0
    filtered = np.convolve(noise, k, mode="same")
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


def make_pop(sr, freq=520.0, dur=0.14):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = freq * (1 + 0.5 * (t / dur))
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 24) * 0.65


def generate_sfx_bgm_wav(out_wav: Path, duration: float, sr: int = 44100):
    n = int(duration * sr)
    buf = np.zeros((n, 2), dtype=np.float32)
    t = np.linspace(0, duration, n, endpoint=False)

    # Light playful acoustic plucked marimba BGM bed (super clean, low volume under VO)
    notes = [261.63, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66, 349.23]
    step = 0.50
    for idx in range(int(duration / step)):
        start = idx * step
        freq = notes[idx % len(notes)]
        nd = 0.34
        ns = int(sr * nd)
        tt = np.linspace(0, nd, ns, endpoint=False)
        tone = (np.sin(2 * np.pi * freq * tt) + 0.25 * np.sin(2 * np.pi * freq * 2 * tt)) * np.exp(-tt * 9.5)
        add_sfx(buf, sr, start, tone, gain=0.042, pan=-0.18 if idx % 2 == 0 else 0.18)

    # Gentle warm city street traffic ambience (0.0s - 14.2s)
    rng = np.random.default_rng(515)
    amb_n = int(min(14.3, duration) * sr)
    rumble = np.convolve(rng.normal(0, 1, amb_n), np.ones(65) / 65.0, mode="same")
    amb_env = np.minimum(1.0, np.linspace(0, 14.3, amb_n) / 0.6) * np.minimum(1.0, (14.3 - np.linspace(0, 14.3, amb_n)) / 0.4)
    buf[:amb_n, 0] += rumble * amb_env * 0.055
    buf[:amb_n, 1] += rumble * amb_env * 0.055

    # Soft passing car whoosh accents in Shot 1A
    add_sfx(buf, sr, 2.35, make_whoosh(sr, 0.55), gain=0.09, pan=-0.25)
    add_sfx(buf, sr, 5.40, make_whoosh(sr, 0.50), gain=0.08, pan=0.25)

    # Shot 1B: Mud puddle splash (11.30s), wooden sign pop (10.85s), and Red X Stamp Slam (13.30s)!
    add_sfx(buf, sr, 10.85, make_pop(sr, 480.0), gain=0.14, pan=0.1)
    add_sfx(buf, sr, 11.30, make_splash(sr, 0.55), gain=0.22, pan=-0.05)
    add_sfx(buf, sr, 13.30, make_stamp(sr, 0.30), gain=0.30, pan=0.0)

    # Whip-pan whoosh transition into 1910 (14.15s)
    add_sfx(buf, sr, 14.15, make_whoosh(sr, 0.46), gain=0.24, pan=0.0)

    # Shot 1C: Gentle vintage 1910 chug-chug engine purr + bright reveal chime (14.55s - 19.40s)
    s1910 = int(14.40 * sr)
    if s1910 < n:
        vt = t[s1910:] - 14.40
        chug = (np.sin(2 * np.pi * 62 * vt) * (0.5 + 0.5 * np.sin(2 * np.pi * 10.5 * vt))) * 0.045
        env_v = np.minimum(1.0, vt / 0.35) * np.minimum(1.0, np.maximum(0.0, (duration - 14.40 - vt) / 0.35))
        buf[s1910:, 0] += chug * env_v
        buf[s1910:, 1] += chug * env_v
    add_sfx(buf, sr, 16.95, make_pop(sr, 640.0, 0.20), gain=0.12, pan=0.0)

    buf = np.clip(buf, -0.95, 0.95)
    pcm = (buf * 32767.0).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated {duration:.2f}s SFX+BGM WAV: {out_wav}", flush=True)


def build_demo(duration: float, fps: int):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "ban_hitam_demo_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "ban_hitam_demo_audio_19s.m4a"
    out_mp4 = OUTPUT_DIR / "ban_hitam_demo_19s.mp4"

    generate_sfx_bgm_wav(sfx_wav, duration)

    # Mix ORIGINAL ElevenLabs VO slice (00:00 -> duration) + SFX/BGM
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

    # Mux deterministic frames + mixed audio into H.264/AAC MP4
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
    parser.add_argument("--duration", type=float, default=19.40)
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()
    build_demo(args.duration, args.fps)
