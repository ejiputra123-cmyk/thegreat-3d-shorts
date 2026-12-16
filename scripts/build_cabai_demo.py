import argparse
import subprocess
import wave
from pathlib import Path
import numpy as np
import imageio_ffmpeg

WORKSPACE = Path(__file__).resolve().parent.parent
ELEVENLABS_AUDIO = WORKSPACE / "assets" / "audio" / "cabai_pedas_voiceover_full.mp3"
OUTPUT_DIR = WORKSPACE / "output"
SR = 44100


def add_mono(buf: np.ndarray, start_sec: float, mono: np.ndarray, gain: float = 1.0, pan: float = 0.0):
    idx = int(round(start_sec * SR))
    if idx >= len(buf) or idx + len(mono) <= 0:
        return
    src_start = max(0, -idx)
    dst_start = max(0, idx)
    length = min(len(mono) - src_start, len(buf) - dst_start)
    if length <= 0:
        return
    seg = mono[src_start : src_start + length] * gain
    angle = (np.clip(pan, -1.0, 1.0) + 1.0) * 0.25 * np.pi
    buf[dst_start : dst_start + length, 0] += seg * np.cos(angle)
    buf[dst_start : dst_start + length, 1] += seg * np.sin(angle)


def synth_kriuk_crunch(seed=42):
    """Crisp fried gorengan KRIUK! bite crunch."""
    dur = 0.26
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(seed)
    noise = rng.normal(0, 1, n)
    # Multi-crack envelope
    env = (
        np.exp(-((t - 0.04) / 0.022) ** 2) * 0.9
        + np.exp(-((t - 0.11) / 0.028) ** 2) * 1.0
        + np.exp(-((t - 0.18) / 0.032) ** 2) * 0.65
    )
    high = noise - np.convolve(noise, np.ones(8) / 8.0, mode="same")
    return high * env * 0.85


def synth_steam_hiss(dur=1.15, seed=77):
    """Hot cartoon ear-steam PSSSS! hiss."""
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(seed)
    noise = rng.normal(0, 1, n)
    high = noise - np.convolve(noise, np.ones(6) / 6.0, mode="same")
    env = np.minimum(1.0, t / 0.08) * np.exp(-t * 2.1)
    whistle = np.sin(2 * np.pi * (2400 - 400 * t) * t) * env * 0.14
    return (high * 0.45 * env + whistle) * 0.72


def synth_wood_stamp():
    """Heavy carved wooden stamp BAM! thud."""
    dur = 0.34
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(88)
    thump = np.sin(2 * np.pi * (125 * np.exp(-t * 14) + 52) * t) * np.exp(-t * 16)
    knock = rng.normal(0, 1, n) * np.exp(-t * 75) * 0.45
    return (thump * 0.9 + knock) * 0.88


def synth_pop(pitch=520.0):
    dur = 0.13
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = pitch * (1.0 + 0.85 * np.exp(-t * 42))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(phase) * np.exp(-t * 28) * 0.56


def synth_whoosh(dur=0.40, seed=901):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(seed)
    noise = rng.normal(0, 1, n)
    smooth = np.convolve(noise, np.ones(18) / 18.0, mode="same")
    low = np.convolve(noise, np.ones(120) / 120.0, mode="same")
    band = (smooth - low) * 3.0
    env = np.sin(np.pi * (t / dur)) ** 1.5
    sweep_f = 540 - 360 * (t / dur)
    sweep = np.sin(2 * np.pi * np.cumsum(sweep_f) / SR) * 0.26
    return (band * 0.55 + sweep) * env * 0.70


def generate_demo_sfx_bgm(duration: float, wav_path: Path):
    total_samples = int(round(duration * SR))
    buf = np.zeros((total_samples, 2), dtype=np.float64)

    # Cozy playful Indonesian acoustic marimba/ukulele-style BGM bed (soft under VO!)
    notes = [261.63, 329.63, 392.00, 523.25, 440.00, 392.00, 329.63, 293.66]
    beat = 0.48
    step = 0
    while step * beat < duration - 0.15:
        ts = step * beat
        f = notes[step % len(notes)]
        ndur = 0.34
        tt = np.linspace(0, ndur, int(SR * ndur), endpoint=False)
        tone = (
            np.sin(2 * np.pi * f * tt) * np.exp(-tt * 7.2)
            + 0.22 * np.sin(2 * np.pi * (f * 2.0) * tt) * np.exp(-tt * 15.0)
        ) * np.minimum(1.0, tt / 0.004)
        add_mono(buf, ts, tone, gain=0.048, pan=-0.16 if step % 2 == 0 else 0.16)
        step += 1

    # Shot 1A: Crisp KRIUK! bite on gorengan & cabai rawit (~1.65s)
    add_mono(buf, 1.62, synth_kriuk_crunch(42), gain=0.68, pan=-0.1)
    # Shot 1B: Fiery ear steam PSSS! (~4.75s & 6.20s)
    add_mono(buf, 4.72, synth_steam_hiss(1.15, seed=77), gain=0.55, pan=0.0)
    add_mono(buf, 6.25, synth_steam_hiss(0.95, seed=78), gain=0.42, pan=0.1)
    # Shot 1C: Wooden sign pop (9.72s) -> Red wood stamp BAM! (12.16s) -> Whip-pan whoosh (15.10s)
    add_mono(buf, 9.72, synth_pop(480.0), gain=0.44, pan=0.2)
    add_mono(buf, 12.16, synth_wood_stamp(), gain=0.78, pan=0.18)
    add_mono(buf, 15.10, synth_whoosh(0.40, seed=105), gain=0.68, pan=0.0)

    buf = np.tanh(buf * 1.05) * 0.92
    pcm = np.clip(buf * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(wav_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated Cabai Act 1 SFX+BGM WAV: {wav_path} ({duration:.2f}s)")


def build_demo_video(duration: float, fps: int):
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "cabai_demo_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "cabai_demo_audio_15s.m4a"
    out_mp4 = OUTPUT_DIR / "cabai_demo_15s.mp4"
    frames_pattern = OUTPUT_DIR / "frames_cabai_demo" / "frame_%04d.jpg"

    generate_demo_sfx_bgm(duration, sfx_wav)

    filter_complex = (
        f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,"
        f"atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,volume=1.12[vo];"
        f"[1:a]atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,volume=0.82[sfx];"
        f"[vo][sfx]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,"
        f"alimiter=limit=0.95[aout]"
    )
    subprocess.run([
        ffmpeg, "-y",
        "-i", str(ELEVENLABS_AUDIO),
        "-i", str(sfx_wav),
        "-filter_complex", filter_complex,
        "-map", "[aout]",
        "-c:a", "aac", "-b:a", "192k",
        str(mixed_m4a),
    ], check=True)
    print(f"[Audio] Mixed Act 1 ElevenLabs audio ready: {mixed_m4a}")

    subprocess.run([
        ffmpeg, "-y",
        "-framerate", str(fps),
        "-i", str(frames_pattern),
        "-i", str(mixed_m4a),
        "-c:v", "libx264",
        "-preset", "medium",
        "-crf", "18",
        "-pix_fmt", "yuv420p",
        "-c:a", "copy",
        "-shortest",
        "-movflags", "+faststart",
        str(out_mp4),
    ], check=True)
    print(f"[Video] Exported Cabai Act 1 Demo MP4: {out_mp4}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--duration", type=float, default=15.50)
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()
    build_demo_video(args.duration, args.fps)
