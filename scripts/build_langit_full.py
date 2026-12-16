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


def synth_sparkle(f0=1568.0, dur=0.45):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = (
        np.sin(2 * np.pi * f0 * t) * np.exp(-t * 8.0)
        + 0.45 * np.sin(2 * np.pi * (f0 * 1.5) * t) * np.exp(-t * 13.0)
    )
    return sig * np.minimum(1.0, t / 0.004) * 0.44


def synth_prism_shimmer(dur=1.45):
    """Magical crystalline arpeggio shimmer as prism splits white light into rainbow!"""
    n = int(SR * dur)
    out = np.zeros(n)
    freqs = [783.99, 987.77, 1174.66, 1396.91, 1567.98, 2093.00]
    for i, f in enumerate(freqs):
        st = int(i * 0.14 * SR)
        rem = n - st
        if rem <= 0:
            continue
        t = np.linspace(0, rem / SR, rem, endpoint=False)
        note = np.sin(2 * np.pi * f * t) * np.exp(-t * 4.5) * np.minimum(1.0, t / 0.008)
        out[st:] += note * 0.28
    return out


def synth_pinball_ding(f0=1320.0):
    """Crisp playful arcade pinball bumper DING-PING!"""
    dur = 0.24
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    bell = (
        np.sin(2 * np.pi * f0 * t) * np.exp(-t * 11.0)
        + 0.55 * np.sin(2 * np.pi * (f0 * 2.02) * t) * np.exp(-t * 16.0)
        + 0.30 * np.sin(2 * np.pi * (f0 * 3.12) * t) * np.exp(-t * 22.0)
    )
    return bell * np.minimum(1.0, t / 0.002) * 0.58


def synth_pop(pitch=520.0):
    dur = 0.13
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = pitch * (1.0 + 0.9 * np.exp(-t * 42))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(phase) * np.exp(-t * 28) * 0.60


def synth_stamp_buzzer():
    dur = 0.36
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(303)
    thump = np.sin(2 * np.pi * (115 * np.exp(-t * 12)) * t) * np.exp(-t * 18)
    buzz = (np.sin(2 * np.pi * 170 * t) + 0.5 * np.sin(2 * np.pi * 255 * t)) * np.exp(-t * 9) * 0.44
    slap = rng.normal(0, 1, n) * np.exp(-t * 80) * 0.34
    return (thump * 0.75 + buzz + slap) * 0.80


def synth_whoosh(dur=0.50, up=False, seed=901):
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
    return (band * 0.55 + sweep) * env * 0.70


def generate_full_sfx_bgm(duration: float, wav_path: Path):
    total_samples = int(round(duration * SR))
    buf = np.zeros((total_samples, 2), dtype=np.float64)

    # Airy bright celesta/marimba BGM bed across all 88.6s (soft under ElevenLabs VO!)
    chord_prog = [
        [293.66, 369.99, 440.00, 587.33],  # D
        [329.63, 392.00, 493.88, 659.25],  # Em7
        [246.94, 369.99, 440.00, 587.33],  # Bm7
        [220.00, 329.63, 440.00, 554.37],  # A
    ]
    beat = 0.50
    step = 0
    while step * beat < duration - 0.35:
        ts = step * beat
        bar = (step // 4) % len(chord_prog)
        f = chord_prog[bar][step % 4]
        ndur = 0.38
        tt = np.linspace(0, ndur, int(SR * ndur), endpoint=False)
        tone = (
            np.sin(2 * np.pi * f * tt) * np.exp(-tt * 6.8)
            + 0.22 * np.sin(2 * np.pi * (f * 2.0) * tt) * np.exp(-tt * 14.0)
        ) * np.minimum(1.0, tt / 0.004)
        fade_out = 1.0 if ts < duration - 2.6 else max(0.0, (duration - ts) / 2.6)
        add_mono(buf, ts, tone, gain=0.046 * fade_out, pan=-0.16 if step % 2 == 0 else 0.16)
        step += 1

    # --- ACT 1 (0.00 - 15.80s) ---
    add_mono(buf, 0.12, synth_sparkle(1568.0, 0.45), gain=0.32, pan=0.0)
    add_mono(buf, 4.52, synth_whoosh(0.68, up=True, seed=111), gain=0.68, pan=0.0)
    add_mono(buf, 5.18, synth_sparkle(1760.0, 0.50), gain=0.34, pan=0.0)
    add_mono(buf, 9.56, synth_pop(480.0), gain=0.40, pan=-0.15)
    add_mono(buf, 12.16, synth_stamp_buzzer(), gain=0.74, pan=0.15)
    add_mono(buf, 15.40, synth_whoosh(0.40, up=False, seed=112), gain=0.66, pan=0.0)

    # --- ACT 2 (15.80 - 31.60s) ---
    add_mono(buf, 16.40, synth_pop(540.0), gain=0.38, pan=-0.2)
    add_mono(buf, 20.92, synth_prism_shimmer(1.55), gain=0.58, pan=0.0)   # Rainbow prism SHIMMER!
    add_mono(buf, 26.20, synth_pop(380.0), gain=0.40, pan=0.0)           # Red long wave
    add_mono(buf, 28.80, synth_pop(720.0), gain=0.40, pan=0.0)           # Blue short wave
    add_mono(buf, 31.22, synth_whoosh(0.40, up=False, seed=211), gain=0.66, pan=0.0)

    # --- ACT 3 (31.60 - 55.10s) ---
    add_mono(buf, 32.10, synth_pop(520.0), gain=0.38, pan=0.0)
    add_mono(buf, 39.00, synth_whoosh(0.85, up=False, seed=311), gain=0.30, pan=0.0)  # Smooth red wave pass
    # HERO PINBALL DING-DING-PING! across Shot 3C (43.0s -> 50.2s)!
    pinball_notes = [1174.66, 1396.91, 1567.98, 1760.00, 1975.53, 1567.98, 2093.00]
    for i in range(18):
        ts = 43.10 + i * 0.39
        if ts < 50.25:
            add_mono(buf, ts, synth_pinball_ding(pinball_notes[i % len(pinball_notes)]), gain=0.42, pan=-0.35 + (i % 4) * 0.23)
    add_mono(buf, 50.65, synth_prism_shimmer(1.30), gain=0.42, pan=0.0)  # Sky fills bright blue!

    # --- ACT 4 (55.10 - 65.60s) ---
    add_mono(buf, 55.12, synth_pop(680.0), gain=0.52, pan=0.0)           # POP! Neon Purple Sky!
    add_mono(buf, 59.45, synth_pop(460.0), gain=0.40, pan=-0.1)          # Sun bars grow
    add_mono(buf, 62.65, synth_pinball_ding(1568.0), gain=0.42, pan=0.2) # Eye needle spikes BIRU!
    add_mono(buf, 64.55, synth_sparkle(1760.0, 0.45), gain=0.38, pan=0.0)# Snap back blue!
    add_mono(buf, 65.22, synth_whoosh(0.40, up=False, seed=411), gain=0.66, pan=0.0)

    # --- ACT 5 (65.60 - 77.40s) ---
    add_mono(buf, 68.82, synth_pop(480.0), gain=0.40, pan=0.0)           # ATMOSFER LEBIH TEBAL
    # Soft distant blue pings fading early along diagonal sunset path
    for i in range(6):
        add_mono(buf, 71.60 + i * 0.48, synth_pinball_ding(1318.5 + i * 110), gain=0.22, pan=-0.25)
    add_mono(buf, 74.60, synth_sparkle(1174.66, 0.70), gain=0.34, pan=0.1) # Warm golden sunset reach
    add_mono(buf, 77.02, synth_whoosh(0.40, up=False, seed=511), gain=0.66, pan=0.0)

    # --- ACT 6 (77.40 - 88.60s) ---
    # Calm magical twinkling sky pinball chimes!
    for i, ts in enumerate([81.20, 82.65, 84.10, 85.45, 86.80]):
        add_mono(buf, ts, synth_pinball_ding(pinball_notes[(i + 2) % len(pinball_notes)]), gain=0.24, pan=-0.25 + (i % 3) * 0.25)
    add_mono(buf, 87.35, synth_sparkle(1760.0, 0.95), gain=0.36, pan=0.0) # Warm serene closing chime!

    buf = np.tanh(buf * 1.05) * 0.92
    pcm = np.clip(buf * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(wav_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated full 88.6s Langit Biru SFX+BGM WAV: {wav_path} ({duration:.2f}s)")


def build_full_video(duration: float, fps: int, audio_only: bool = False):
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "langit_biru_full_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "langit_biru_full_audio_88s.m4a"
    out_mp4 = OUTPUT_DIR / "kenapa_langit_biru_final.mp4"
    frames_pattern = OUTPUT_DIR / "frames_langit_full" / "frame_%04d.jpg"

    generate_full_sfx_bgm(duration, sfx_wav)

    # Strictly preserve 100% original ElevenLabs master VO + soft SFX/BGM bed!
    filter_complex = (
        f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,"
        f"apad=whole_dur={duration:.3f},atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,"
        f"volume=1.14[vo];"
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
    print(f"[Audio] Mixed full 88.6s ElevenLabs audio ready: {mixed_m4a}")

    if audio_only:
        return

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
    print(f"[Video] Exported FINAL Langit Biru MP4: {out_mp4}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--duration", type=float, default=88.60)
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--audio-only", action="store_true")
    args = parser.parse_args()
    build_full_video(args.duration, args.fps, audio_only=args.audio_only)
