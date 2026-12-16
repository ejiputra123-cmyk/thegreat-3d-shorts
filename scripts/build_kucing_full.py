import argparse
import math
import subprocess
import wave
from pathlib import Path
import numpy as np
import imageio_ffmpeg

WORKSPACE = Path(__file__).resolve().parent.parent
OUTPUT_DIR = WORKSPACE / "output"
VO_PATH = WORKSPACE / "assets" / "audio" / "kucing_mendarat_voiceover_full.mp3"
FRAMES_DIR = OUTPUT_DIR / "frames_kucing_full"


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


def make_scratch_slide(sr, dur=0.35):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(321)
    rasp = np.convolve(rng.normal(0, 1, n), np.ones(6) / 6.0, mode="same") * 0.35
    env = np.sin(np.pi * t / dur) ** 1.2
    return rasp * env


def make_soft_paw_tap(sr, dur=0.18):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    thump = np.sin(2 * np.pi * (125 * np.exp(-t * 8) + 45) * t) * np.exp(-t * 22) * 0.65
    rng = np.random.default_rng(505)
    pat = np.convolve(rng.normal(0, 1, n), np.ones(14) / 14.0, mode="same") * np.exp(-t * 26) * 0.28
    return thump + pat


def make_gyro_hum(sr, dur=9.0):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    hum = np.sin(2 * np.pi * 132 * t) * 0.16 + np.sin(2 * np.pi * 264 * t) * 0.08
    env = np.minimum(1.0, t / 0.5) * np.minimum(1.0, (dur - t) / 0.5)
    return hum * env


def make_skate_carve(sr, dur=3.8):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(818)
    blade = np.convolve(rng.normal(0, 1, n), np.ones(5) / 5.0, mode="same") * 0.16
    swell = 0.55 + 0.45 * np.sin(2 * np.pi * 0.6 * t)
    env = np.minimum(1.0, t / 0.3) * np.minimum(1.0, (dur - t) / 0.3)
    return blade * swell * env


def make_buzzer_stamp(sr, dur=0.28):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    return (np.sin(2 * np.pi * 140 * t) + 0.5 * np.sin(2 * np.pi * 210 * t)) * np.exp(-t * 10) * 0.45


def make_chime(sr, freq=880.0, dur=0.65):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    return (np.sin(2 * np.pi * freq * t) + 0.40 * np.sin(2 * np.pi * freq * 1.5 * t)) * np.exp(-t * 6.0) * 0.48


def generate_full_sfx_bgm_wav(out_wav: Path, duration: float, sr: int = 44100):
    n = int(duration * sr)
    buf = np.zeros((n, 2), dtype=np.float32)

    # Playful acoustic marimba/pluck BGM across full 87.60s
    notes = [349.23, 440.00, 523.25, 659.25, 523.25, 440.00, 392.00, 349.23]
    step = 0.50
    for idx in range(int(duration / step)):
        start = idx * step
        fade = min(1.0, max(0.0, (duration - start) / 2.5))
        freq = notes[idx % len(notes)]
        nd = 0.34
        ns = int(sr * nd)
        tt = np.linspace(0, nd, ns, endpoint=False)
        tone = (np.sin(2 * np.pi * freq * tt) + 0.22 * np.sin(2 * np.pi * freq * 2 * tt)) * np.exp(-tt * 8.2)
        add_sfx(buf, sr, start, tone, gain=0.036 * fade, pan=-0.16 if idx % 2 == 0 else 0.16)

    # ACT 1 (0.00 - 15.10s): Cabinet slip, air fall whoosh, cushioned 4-paw tap, "?" chime
    add_sfx(buf, sr, 0.80, make_scratch_slide(sr, 0.35), gain=0.18, pan=0.1)
    add_sfx(buf, sr, 2.35, make_whoosh(sr, 0.65), gain=0.16, pan=0.0)
    add_sfx(buf, sr, 6.65, make_soft_paw_tap(sr, 0.22), gain=0.28, pan=0.0)
    add_sfx(buf, sr, 11.75, make_chime(sr, 784.0, 0.50), gain=0.14, pan=-0.1)
    add_sfx(buf, sr, 14.88, make_whoosh(sr, 0.40), gain=0.22, pan=0.0)

    # ACT 2 (15.10 - 30.05s): Brass gyroscope hum + neural signal ping
    add_sfx(buf, sr, 20.60, make_gyro_hum(sr, 9.0), gain=0.14, pan=0.15)
    add_sfx(buf, sr, 24.90, make_chime(sr, 987.77, 0.55), gain=0.14, pan=0.0)
    add_sfx(buf, sr, 29.83, make_whoosh(sr, 0.40), gain=0.22, pan=0.0)

    # ACT 3 (30.05 - 50.86s): Rigid bar red-X stamp + slow-mo front twist swoosh
    add_sfx(buf, sr, 35.30, make_buzzer_stamp(sr), gain=0.18, pan=0.0)
    add_sfx(buf, sr, 42.10, make_whoosh(sr, 0.55), gain=0.16, pan=0.1)
    add_sfx(buf, sr, 50.64, make_whoosh(sr, 0.40), gain=0.22, pan=0.0)

    # ACT 4 (50.86 - 63.76s): Rear twist swoosh + Ice rink skate carve + spin sparkle
    add_sfx(buf, sr, 53.40, make_whoosh(sr, 0.55), gain=0.16, pan=-0.1)
    add_sfx(buf, sr, 58.85, make_whoosh(sr, 0.40), gain=0.22, pan=0.0)
    add_sfx(buf, sr, 59.15, make_skate_carve(sr, 4.2), gain=0.18, pan=0.0)
    add_sfx(buf, sr, 61.20, make_chime(sr, 1046.5, 0.55), gain=0.14, pan=0.0)
    add_sfx(buf, sr, 63.54, make_whoosh(sr, 0.40), gain=0.22, pan=0.0)

    # ACT 5 (63.76 - 78.13s): Cushioned shock-absorber paw tap + gentle hug chime
    add_sfx(buf, sr, 67.15, make_soft_paw_tap(sr, 0.24), gain=0.28, pan=-0.1)
    add_sfx(buf, sr, 71.11, make_whoosh(sr, 0.40), gain=0.22, pan=0.0)
    add_sfx(buf, sr, 71.45, make_chime(sr, 784.0, 0.65), gain=0.13, pan=0.0)
    add_sfx(buf, sr, 77.91, make_whoosh(sr, 0.40), gain=0.22, pan=0.0)

    # ACT 6 (78.13 - 87.60s): Golden-hour Scholar Cat chime finale
    add_sfx(buf, sr, 78.40, make_chime(sr, 880.0, 0.70), gain=0.15, pan=0.0)
    add_sfx(buf, sr, 84.20, make_chime(sr, 1174.66, 0.90), gain=0.16, pan=0.0)

    buf = np.clip(buf, -0.95, 0.95)
    pcm = (buf * 32767.0).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated full {duration:.2f}s Kucing SFX+BGM WAV: {out_wav}", flush=True)


def build_full(duration: float, fps: int):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "kucing_full_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "kucing_full_audio_87s.m4a"
    out_mp4 = OUTPUT_DIR / "kenapa_kucing_mendarat_final.mp4"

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
    parser.add_argument("--duration", type=float, default=87.60)
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()
    build_full(args.duration, args.fps)
