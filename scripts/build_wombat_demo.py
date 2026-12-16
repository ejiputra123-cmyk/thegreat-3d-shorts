import argparse
import subprocess
import wave
from pathlib import Path
import numpy as np
import imageio_ffmpeg

WORKSPACE = Path(__file__).resolve().parent.parent
ELEVENLABS_AUDIO = WORKSPACE / "assets" / "audio" / "wombat_voiceover_full.mp3"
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


def synth_sparkle(f0=1568.0, dur=0.35):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = (
        np.sin(2 * np.pi * f0 * t) * np.exp(-t * 9.0)
        + 0.45 * np.sin(2 * np.pi * (f0 * 1.5) * t) * np.exp(-t * 14.0)
    )
    return sig * np.minimum(1.0, t / 0.004) * 0.42


def synth_pop(pitch=520.0):
    dur = 0.13
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = pitch * (1.0 + 0.9 * np.exp(-t * 42))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(phase) * np.exp(-t * 28) * 0.62


def synth_whip_whoosh(dur=0.42, seed=901):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(seed)
    noise = rng.normal(0, 1, n)
    smooth = np.convolve(noise, np.ones(18) / 18.0, mode="same")
    low = np.convolve(noise, np.ones(120) / 120.0, mode="same")
    band = (smooth - low) * 3.0
    env = np.sin(np.pi * (t / dur)) ** 1.6
    sweep_f = 560 - 380 * (t / dur)
    sweep = np.sin(2 * np.pi * np.cumsum(sweep_f) / SR) * 0.28
    return (band * 0.55 + sweep) * env * 0.72


def generate_demo_sfx_bgm(duration: float, wav_path: Path):
    total_samples = int(round(duration * SR))
    buf = np.zeros((total_samples, 2), dtype=np.float64)

    # Light playful outback marimba BGM (very soft under ElevenLabs VO!)
    notes = [261.63, 329.63, 392.00, 440.00, 392.00, 329.63, 293.66, 392.00]
    beat = 0.50
    step = 0
    while step * beat < duration - 0.15:
        ts = step * beat
        f = notes[step % len(notes)]
        ndur = 0.34
        tt = np.linspace(0, ndur, int(SR * ndur), endpoint=False)
        marimba = (
            np.sin(2 * np.pi * f * tt) * np.exp(-tt * 7.5)
            + 0.22 * np.sin(2 * np.pi * (f * 2.0) * tt) * np.exp(-tt * 15.0)
        ) * np.minimum(1.0, tt / 0.004)
        add_mono(buf, ts, marimba, gain=0.052, pan=-0.18 if step % 2 == 0 else 0.18)
        step += 1

    # Shot 1A: Crisp dice sparkles + cheerful pop on Wombat & AUSTRALIA
    add_mono(buf, 0.12, synth_sparkle(1568.0), gain=0.35, pan=0.0)
    add_mono(buf, 4.10, synth_sparkle(1760.0), gain=0.32, pan=0.1)
    add_mono(buf, 5.45, synth_pop(480.0), gain=0.48, pan=-0.2)
    add_mono(buf, 6.82, synth_pop(640.0), gain=0.44, pan=0.15)

    # Shot 1B: Pop-pop-pop! as 24 miniature cubes stack onto flat rock (8.85s -> 13.80s)
    for i in range(24):
        ts = 8.85 + i * 0.215
        pitch = 420.0 + (i % 6) * 65.0 + (i // 6) * 35.0
        add_mono(buf, ts, synth_pop(pitch), gain=0.36, pan=-0.25 + (i % 3) * 0.25)

    # 100 KUBUS completion twinkle
    add_mono(buf, 13.55, synth_sparkle(2093.0, 0.55), gain=0.42, pan=0.0)

    # Shot 1C: Scientist curious pop + fast horizontal whip-pan whoosh (18.20s)
    add_mono(buf, 15.72, synth_pop(460.0), gain=0.42, pan=0.25)
    add_mono(buf, 15.92, synth_sparkle(1318.5, 0.35), gain=0.30, pan=0.2)
    add_mono(buf, 18.18, synth_whip_whoosh(0.42), gain=0.68, pan=0.0)

    buf = np.tanh(buf * 1.05) * 0.92
    pcm = np.clip(buf * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(wav_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated Act 1 SFX+BGM WAV: {wav_path} ({duration:.2f}s)")


def build_demo_video(duration: float, fps: int):
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "wombat_demo_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "wombat_demo_audio_18s.m4a"
    out_mp4 = OUTPUT_DIR / "wombat_demo_18s.mp4"
    frames_pattern = OUTPUT_DIR / "frames_wombat_demo" / "frame_%04d.jpg"

    generate_demo_sfx_bgm(duration, sfx_wav)

    # Strictly preserve original ElevenLabs voiceover (00:00 -> duration) + subtle SFX/BGM bed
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
    print(f"[Video] Exported Wombat Act 1 Demo MP4: {out_mp4}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--duration", type=float, default=18.60)
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()
    build_demo_video(args.duration, args.fps)
