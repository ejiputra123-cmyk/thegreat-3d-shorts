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
    dur = 0.26
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(seed)
    noise = rng.normal(0, 1, n)
    env = (
        np.exp(-((t - 0.04) / 0.022) ** 2) * 0.9
        + np.exp(-((t - 0.11) / 0.028) ** 2) * 1.0
        + np.exp(-((t - 0.18) / 0.032) ** 2) * 0.65
    )
    high = noise - np.convolve(noise, np.ones(8) / 8.0, mode="same")
    return high * env * 0.85


def synth_steam_hiss(dur=1.10, seed=77):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(seed)
    noise = rng.normal(0, 1, n)
    high = noise - np.convolve(noise, np.ones(6) / 6.0, mode="same")
    env = np.minimum(1.0, t / 0.08) * np.exp(-t * 2.1)
    whistle = np.sin(2 * np.pi * (2350 - 380 * t) * t) * env * 0.12
    return (high * 0.45 * env + whistle) * 0.68


def synth_wood_stamp():
    dur = 0.34
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(88)
    thump = np.sin(2 * np.pi * (125 * np.exp(-t * 14) + 52) * t) * np.exp(-t * 16)
    knock = rng.normal(0, 1, n) * np.exp(-t * 75) * 0.45
    return (thump * 0.9 + knock) * 0.86


def synth_klik_zap():
    """Sharp mechanical click + electric hack zap!"""
    dur = 0.32
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    click = np.sin(2 * np.pi * 1600 * t) * np.exp(-t * 70)
    zap_f = 920 + 680 * np.sin(2 * np.pi * 38 * t)
    zap = np.sin(2 * np.pi * np.cumsum(zap_f) / SR) * np.exp(-t * 11) * 0.55
    return (click * 0.7 + zap) * 0.82


def synth_soft_siren(dur=4.8):
    """Gentle cartoon Brain HQ emergency alarm siren (soft under VO!)."""
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    sweep = 620 + 260 * np.sin(2 * np.pi * 1.45 * t)
    sig = np.sin(2 * np.pi * np.cumsum(sweep) / SR)
    env = np.minimum(1.0, t / 0.25) * np.minimum(1.0, (dur - t) / 0.35)
    return sig * env * 0.22


def synth_pour_splash(dur=2.4, thick=False, seed=19):
    """Liquid pour (crisp water splash vs smooth creamy milk pour)."""
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(seed)
    noise = rng.normal(0, 1, n)
    w = 34 if thick else 12
    filt = np.convolve(noise, np.ones(w) / w, mode="same")
    env = np.minimum(1.0, t / 0.22) * np.minimum(1.0, (dur - t) / 0.35)
    bub = np.sin(2 * np.pi * (420 + 180 * np.sin(2 * np.pi * 6.5 * t)) * t) * 0.16
    return (filt * 0.6 + bub) * env * 0.55


def synth_bird_chirp():
    """Cheerful short tropical songbird chirp!"""
    dur = 0.42
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    f1 = 2200 + 1200 * np.sin(np.pi * np.minimum(1.0, t / 0.16))
    e1 = np.exp(-((t - 0.08) / 0.045) ** 2)
    f2 = 2600 + 1350 * np.sin(np.pi * np.maximum(0.0, np.minimum(1.0, (t - 0.20) / 0.18)))
    e2 = np.exp(-((t - 0.28) / 0.055) ** 2)
    return (np.sin(2 * np.pi * np.cumsum(f1) / SR) * e1 + np.sin(2 * np.pi * np.cumsum(f2) / SR) * e2) * 0.46


def synth_sparkle(f0=1568.0, dur=0.45):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = (
        np.sin(2 * np.pi * f0 * t) * np.exp(-t * 8.0)
        + 0.45 * np.sin(2 * np.pi * (f0 * 1.5) * t) * np.exp(-t * 13.0)
    )
    return sig * np.minimum(1.0, t / 0.004) * 0.42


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


def generate_full_sfx_bgm(duration: float, wav_path: Path):
    total_samples = int(round(duration * SR))
    buf = np.zeros((total_samples, 2), dtype=np.float64)

    # Cozy playful acoustic marimba BGM bed across all 86.2s (soft under ElevenLabs VO!)
    chord_prog = [
        [261.63, 329.63, 392.00, 523.25],  # C
        [220.00, 261.63, 329.63, 440.00],  # Am
        [174.61, 220.00, 261.63, 349.23],  # F
        [196.00, 246.94, 293.66, 392.00],  # G
    ]
    beat = 0.48
    step = 0
    while step * beat < duration - 0.35:
        ts = step * beat
        bar = (step // 4) % len(chord_prog)
        f = chord_prog[bar][step % 4]
        ndur = 0.34
        tt = np.linspace(0, ndur, int(SR * ndur), endpoint=False)
        tone = (
            np.sin(2 * np.pi * f * tt) * np.exp(-tt * 7.2)
            + 0.22 * np.sin(2 * np.pi * (f * 2.0) * tt) * np.exp(-tt * 15.0)
        ) * np.minimum(1.0, tt / 0.004)
        fade_out = 1.0 if ts < duration - 2.5 else max(0.0, (duration - ts) / 2.5)
        add_mono(buf, ts, tone, gain=0.044 * fade_out, pan=-0.16 if step % 2 == 0 else 0.16)
        step += 1

    # --- ACT 1 (0.00 - 15.50s) ---
    add_mono(buf, 1.62, synth_kriuk_crunch(42), gain=0.66, pan=-0.1)
    add_mono(buf, 4.72, synth_steam_hiss(1.15, seed=77), gain=0.52, pan=0.0)
    add_mono(buf, 6.25, synth_steam_hiss(0.95, seed=78), gain=0.40, pan=0.1)
    add_mono(buf, 9.72, synth_pop(480.0), gain=0.42, pan=0.2)
    add_mono(buf, 12.16, synth_wood_stamp(), gain=0.76, pan=0.18)
    add_mono(buf, 15.10, synth_whoosh(0.40, seed=105), gain=0.66, pan=0.0)

    # --- ACT 2 (15.50 - 33.05s) ---
    for i, ts in enumerate([18.06, 18.70, 19.34, 19.86, 20.38]):
        add_mono(buf, ts, synth_pop(460.0 + i * 75.0), gain=0.38, pan=-0.2 + i * 0.1)
    add_mono(buf, 23.62, synth_pop(620.0), gain=0.40, pan=-0.15)        # Capsaicin leaps out
    add_mono(buf, 26.92, synth_klik_zap(), gain=0.72, pan=0.0)          # KLIK-ZAP! Hacks SENSOR PANAS
    add_mono(buf, 32.67, synth_whoosh(0.40, seed=205), gain=0.66, pan=0.0)

    # --- ACT 3 (33.05 - 42.65s) ---
    add_mono(buf, 34.80, synth_soft_siren(4.85), gain=0.62, pan=0.0)    # Brain HQ emergency siren!
    add_mono(buf, 36.45, synth_wood_stamp(), gain=0.42, pan=0.2)        # Red lever pulled
    add_mono(buf, 40.30, synth_sparkle(1318.5, 0.45), gain=0.36, pan=0.2) # 37C NORMAL calm chime

    # --- ACT 4 (42.65 - 53.98s) ---
    add_mono(buf, 45.75, synth_pour_splash(1.8, thick=False, seed=41), gain=0.34, pan=-0.2) # Keringat pipe rush
    for i in range(4):
        add_mono(buf, 48.05 + i * 0.34, synth_sparkle(1480.0 + i * 160.0, 0.35), gain=0.36, pan=0.2) # Endorfin capsules!
    add_mono(buf, 49.24, synth_whoosh(0.36, seed=405), gain=0.62, pan=0.0)
    add_mono(buf, 51.00, synth_kriuk_crunch(49), gain=0.58, pan=-0.1)   # Happy second bite!
    add_mono(buf, 53.60, synth_whoosh(0.40, seed=406), gain=0.66, pan=0.0)

    # --- ACT 5 (53.98 - 66.50s) ---
    add_mono(buf, 55.85, synth_pour_splash(2.8, thick=False, seed=51), gain=0.46, pan=-0.15) # Air putih splash
    add_mono(buf, 61.85, synth_pour_splash(2.5, thick=True, seed=52), gain=0.44, pan=0.15)   # Creamy milk pour
    add_mono(buf, 65.00, synth_sparkle(1760.0, 0.55), gain=0.42, pan=0.0)                    # Spotless clean shine!
    add_mono(buf, 66.12, synth_whoosh(0.40, seed=506), gain=0.66, pan=0.0)

    # --- ACT 6 (66.50 - 76.28s) ---
    add_mono(buf, 68.15, synth_steam_hiss(0.75, seed=61), gain=0.42, pan=-0.2) # Mammal chili shock!
    add_mono(buf, 70.35, synth_bird_chirp(), gain=0.68, pan=0.15)              # Cheerful songbird chirp!
    add_mono(buf, 72.50, synth_bird_chirp(), gain=0.52, pan=0.0)
    for i in range(4):
        add_mono(buf, 73.35 + i * 0.55, synth_pop(540.0 + i * 70.0), gain=0.36, pan=-0.2 + i * 0.15) # Sprouts pop!
    add_mono(buf, 75.90, synth_whoosh(0.40, seed=606), gain=0.66, pan=0.0)

    # --- ACT 7 (76.28 - 86.20s) ---
    add_mono(buf, 77.20, synth_sparkle(1396.91, 0.55), gain=0.30, pan=0.0)
    add_mono(buf, 84.35, synth_sparkle(1760.0, 0.90), gain=0.38, pan=0.0)      # Warm golden finale chime

    buf = np.tanh(buf * 1.05) * 0.92
    pcm = np.clip(buf * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(wav_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated full 86.2s Cabai SFX+BGM WAV: {wav_path} ({duration:.2f}s)")


def build_full_video(duration: float, fps: int, audio_only: bool = False):
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "cabai_full_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "cabai_full_audio_86s.m4a"
    out_mp4 = OUTPUT_DIR / "bukan_rasa_pedas_cabai_final.mp4"
    frames_pattern = OUTPUT_DIR / "frames_cabai_full" / "frame_%04d.jpg"

    generate_full_sfx_bgm(duration, sfx_wav)

    # Preserve 100% original ElevenLabs master VO + subtle SFX/BGM bed!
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
    print(f"[Audio] Mixed full 86.2s ElevenLabs audio ready: {mixed_m4a}")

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
    print(f"[Video] Exported FINAL Cabai MP4: {out_mp4}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--duration", type=float, default=86.20)
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--audio-only", action="store_true")
    args = parser.parse_args()
    build_full_video(args.duration, args.fps, audio_only=args.audio_only)
