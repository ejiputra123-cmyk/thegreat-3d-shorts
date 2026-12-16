import argparse
import subprocess
import wave
from pathlib import Path
import numpy as np
import imageio_ffmpeg

WORKSPACE = Path(__file__).resolve().parent.parent
ELEVENLABS_AUDIO = WORKSPACE / "assets" / "audio" / "langit_biru_voiceover_full.mp3"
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


def synth_sparkle(f0=1568.0, dur=0.40):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = (
        np.sin(2 * np.pi * f0 * t) * np.exp(-t * 8.5)
        + 0.45 * np.sin(2 * np.pi * (f0 * 1.5) * t) * np.exp(-t * 13.0)
    )
    return sig * np.minimum(1.0, t / 0.004) * 0.42


def synth_pop(pitch=520.0):
    dur = 0.13
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = pitch * (1.0 + 0.9 * np.exp(-t * 42))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(phase) * np.exp(-t * 28) * 0.58


def synth_stamp_buzzer():
    dur = 0.36
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(303)
    thump = np.sin(2 * np.pi * (115 * np.exp(-t * 12)) * t) * np.exp(-t * 18)
    buzz = (np.sin(2 * np.pi * 170 * t) + 0.5 * np.sin(2 * np.pi * 255 * t)) * np.exp(-t * 9) * 0.44
    slap = rng.normal(0, 1, n) * np.exp(-t * 80) * 0.34
    return (thump * 0.75 + buzz + slap) * 0.80


def synth_whoosh(dur=0.55, up=True, seed=901):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(seed)
    noise = rng.normal(0, 1, n)
    smooth = np.convolve(noise, np.ones(18) / 18.0, mode="same")
    low = np.convolve(noise, np.ones(120) / 120.0, mode="same")
    band = (smooth - low) * 3.0
    env = np.sin(np.pi * (t / dur)) ** 1.5
    sweep_f = (220 + 480 * (t / dur)) if up else (560 - 380 * (t / dur))
    sweep = np.sin(2 * np.pi * np.cumsum(sweep_f) / SR) * 0.28
    return (band * 0.55 + sweep) * env * 0.72


def generate_demo_sfx_bgm(duration: float, wav_path: Path):
    total_samples = int(round(duration * SR))
    buf = np.zeros((total_samples, 2), dtype=np.float64)

    # Light airy curious marimba/celesta BGM bed (very soft under ElevenLabs VO!)
    notes = [293.66, 369.99, 440.00, 587.33, 440.00, 369.99, 329.63, 440.00]
    beat = 0.50
    step = 0
    while step * beat < duration - 0.15:
        ts = step * beat
        f = notes[step % len(notes)]
        ndur = 0.38
        tt = np.linspace(0, ndur, int(SR * ndur), endpoint=False)
        tone = (
            np.sin(2 * np.pi * f * tt) * np.exp(-tt * 6.8)
            + 0.22 * np.sin(2 * np.pi * (f * 2.0) * tt) * np.exp(-tt * 14.0)
        ) * np.minimum(1.0, tt / 0.004)
        add_mono(buf, ts, tone, gain=0.048, pan=-0.16 if step % 2 == 0 else 0.16)
        step += 1

    # Shot 1A: Bright morning chime
    add_mono(buf, 0.12, synth_sparkle(1568.0, 0.45), gain=0.32, pan=0.0)
    # Shot 1B: Cloud breakthrough zoom whoosh UP into space + White Sun shimmer
    add_mono(buf, 4.52, synth_whoosh(0.68, up=True, seed=111), gain=0.68, pan=0.0)
    add_mono(buf, 5.18, synth_sparkle(1760.0, 0.50), gain=0.34, pan=0.0)
    # Shot 1C: Beach transition pop, curious ?, then SLAM! red stamp buzzer + whip-pan whoosh
    add_mono(buf, 9.56, synth_pop(480.0), gain=0.40, pan=-0.15)
    add_mono(buf, 12.16, synth_stamp_buzzer(), gain=0.74, pan=0.15)
    add_mono(buf, 15.40, synth_whoosh(0.40, up=False, seed=112), gain=0.66, pan=0.0)

    buf = np.tanh(buf * 1.05) * 0.92
    pcm = np.clip(buf * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(wav_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated Langit Biru Act 1 SFX+BGM WAV: {wav_path} ({duration:.2f}s)")


def build_demo_video(duration: float, fps: int):
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "langit_biru_demo_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "langit_biru_demo_audio_15s.m4a"
    out_mp4 = OUTPUT_DIR / "langit_biru_demo_15s.mp4"
    frames_pattern = OUTPUT_DIR / "frames_langit_demo" / "frame_%04d.jpg"

    generate_demo_sfx_bgm(duration, sfx_wav)

    # Preserve 100% original ElevenLabs VO (00:00 -> duration) + subtle SFX/BGM underneath
    filter_complex = (
        f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,"
        f"atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,volume=1.12[vo];"
        f"[1:a]atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,volume=0.80[sfx];"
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
    print(f"[Video] Exported Langit Biru Act 1 Demo MP4: {out_mp4}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--duration", type=float, default=15.80)
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()
    build_demo_video(args.duration, args.fps)
