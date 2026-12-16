import argparse
import math
import subprocess
import wave
from pathlib import Path
import numpy as np
import imageio_ffmpeg

WORKSPACE = Path(__file__).resolve().parent.parent
OUTPUT_DIR = WORKSPACE / "output"
VO_PATH = WORKSPACE / "assets" / "audio" / "the_bloop_voiceover_full.mp3"
FRAMES_DIR = OUTPUT_DIR / "frames_bloop_full"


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


def make_whoosh(sr, dur=0.36):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(151)
    smooth = np.convolve(rng.normal(0, 1, n), np.ones(18) / 18.0, mode="same")
    env = np.sin(np.pi * t / dur) ** 1.4
    sweep = np.sin(2 * np.pi * (155 + 270 * t / dur) * t) * 0.18
    return (smooth * 0.82 + sweep) * env


def make_sonar_ping(sr, freq=1280.0, dur=0.95):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    env = np.minimum(1.0, t / 0.012) * np.exp(-t * 4.2)
    sig = np.sin(2 * np.pi * freq * t) + 0.22 * np.sin(2 * np.pi * freq * 2.0 * t) * np.exp(-t * 9.0)
    return sig * env * 0.42


def make_bloop_sub_sweep(sr, dur=3.2):
    """Authentic Bloop-inspired soft sub-bass rising low-frequency underwater hum."""
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    # Frequency rises gradually from ~44Hz up to ~96Hz with subtle underwater resonance
    f0, f1 = 44.0, 96.0
    phase = 2 * np.pi * (f0 * t + 0.5 * (f1 - f0) * (t ** 2) / dur)
    hum = np.sin(phase) * 0.72 + np.sin(phase * 2.0) * 0.22 + np.sin(phase * 3.0) * 0.08
    env = np.sin(np.pi * t / dur) ** 1.25
    return hum * env * 0.55


def make_pop(sr, freq=540.0, dur=0.14):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    f = freq * (1.0 + 0.80 * np.exp(-t * 28.0))
    return np.sin(2 * np.pi * f * t) * np.exp(-t * 26.0) * 0.55


def make_chime(sr, freq=880.0, dur=0.85):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    sig = (
        np.sin(2 * np.pi * freq * t)
        + 0.45 * np.sin(2 * np.pi * freq * 1.25 * t)
        + 0.30 * np.sin(2 * np.pi * freq * 1.5 * t)
    )
    return sig * np.exp(-t * 4.8) * 0.42


def make_ice_crack(sr, dur=0.55, seed=515):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(seed)
    raw = rng.normal(0, 1, n)
    sharp = raw - np.convolve(raw, np.ones(6) / 6.0, mode="same")
    # Crisp glacial snap + brittle secondary crackles
    burst = np.exp(-t * 16.0) + 0.55 * np.exp(-np.abs(t - 0.14) * 34.0) + 0.40 * np.exp(-np.abs(t - 0.29) * 28.0)
    thump = np.sin(2 * np.pi * (95.0 * np.exp(-t * 6.0) + 42.0) * t) * np.exp(-t * 8.0) * 0.52
    return (sharp * burst * 0.65 + thump)


def make_icequake_rumble(sr, dur=4.2):
    n = int(sr * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(717)
    raw = rng.normal(0, 1, n)
    low = np.convolve(raw, np.ones(110) / 110.0, mode="same") * 3.8
    sub = np.sin(2 * np.pi * (46.0 + 12.0 * np.sin(2 * np.pi * 0.55 * t)) * t) * 0.42
    env = np.minimum(1.0, t / 0.25) * np.exp(-np.maximum(0.0, t - 0.8) * 0.68)
    return (low + sub) * env * 0.55


def generate_atmospheric_pad(buf, sr, duration):
    """Deep-sea mystery synth pad shifting smoothly into wondrous scientific reveal chords."""
    n = len(buf)
    t = np.linspace(0, duration, n, endpoint=False)

    # Chord progression segments (soft low-mid warm sine/harmonic voices)
    sections = [
        # (start, end, freqs, gain)
        (0.00, 19.10, [73.42, 146.83, 220.00, 261.63], 0.026),   # Act 1: Dm7 NOAA sonar suspense
        (19.10, 33.88, [65.41, 130.81, 196.00, 293.66], 0.026),  # Act 2: Csus2 vast Pacific ocean
        (33.88, 47.82, [58.27, 116.54, 174.61, 220.00], 0.028),  # Act 3: Bbmaj7 dark abyssal trench
        (47.82, 63.10, [87.31, 174.61, 220.00, 261.63], 0.025),  # Act 4: Fmaj polar investigation -> reveal
        (63.10, 81.08, [98.00, 146.83, 246.94, 293.66], 0.027),  # Act 5: Gmaj monumental icequake reveal
        (81.08, 95.50, [73.42, 146.83, 220.00, 329.63], 0.025),  # Act 6: Dsus2 lingering ocean wonder
    ]

    for s0, s1, freqs, g in sections:
        i0 = max(0, int((s0 - 0.6) * sr))
        i1 = min(n, int((s1 + 0.6) * sr))
        tt = t[i0:i1]
        # Smooth crossfade envelope
        fade_in = np.clip((tt - (s0 - 0.6)) / 1.4, 0.0, 1.0)
        fade_out = np.clip(((s1 + 0.6) - tt) / 1.4, 0.0, 1.0)
        end_fade = np.clip((duration - tt) / 2.2, 0.0, 1.0)
        env = fade_in * fade_out * end_fade
        lfo = 0.85 + 0.15 * np.sin(2 * np.pi * 0.22 * tt)

        pad_l = np.zeros_like(tt)
        pad_r = np.zeros_like(tt)
        for idx, f in enumerate(freqs):
            w = 0.34 if idx == 0 else (0.28 if idx == 1 else 0.19)
            pad_l += np.sin(2 * np.pi * (f - 0.18) * tt + idx) * w
            pad_r += np.sin(2 * np.pi * (f + 0.18) * tt + idx * 1.4) * w

        buf[i0:i1, 0] += pad_l * env * lfo * g
        buf[i0:i1, 1] += pad_r * env * lfo * g


def generate_full_sfx_bgm_wav(out_wav: Path, duration: float, sr: int = 44100):
    n = int(duration * sr)
    buf = np.zeros((n, 2), dtype=np.float32)

    # 1. Atmospheric Deep-Sea Mystery -> Scientific Reveal Pad
    generate_atmospheric_pad(buf, sr, duration)

    # 2. BABAK 1 (0.00 - 19.10s): NOAA sonar pings, rising Bloop sub-bass sweep, whip-pan
    add_sfx(buf, sr, 0.80, make_sonar_ping(sr, 1180.0, 0.90), gain=0.12, pan=-0.22)
    add_sfx(buf, sr, 6.60, make_sonar_ping(sr, 1240.0, 0.85), gain=0.11, pan=-0.15)
    add_sfx(buf, sr, 10.45, make_sonar_ping(sr, 1480.0, 0.90), gain=0.16, pan=-0.10)
    add_sfx(buf, sr, 13.75, make_bloop_sub_sweep(sr, 3.60), gain=0.22, pan=0.0)
    add_sfx(buf, sr, 17.50, make_sonar_ping(sr, 960.0, 0.95), gain=0.14, pan=0.15)
    add_sfx(buf, sr, 18.78, make_whoosh(sr, 0.36), gain=0.20, pan=0.0)

    # 3. BABAK 2 (19.10 - 33.88s): Synced 3-hydrophone pings + giant Bloop rumble vs whale
    add_sfx(buf, sr, 20.80, make_sonar_ping(sr, 1320.0, 0.85), gain=0.13, pan=-0.45)
    add_sfx(buf, sr, 22.40, make_sonar_ping(sr, 1360.0, 0.85), gain=0.13, pan=0.0)
    add_sfx(buf, sr, 24.00, make_sonar_ping(sr, 1400.0, 0.85), gain=0.13, pan=0.45)
    add_sfx(buf, sr, 28.40, make_bloop_sub_sweep(sr, 3.30), gain=0.20, pan=0.0)
    add_sfx(buf, sr, 33.56, make_whoosh(sr, 0.36), gain=0.20, pan=0.0)

    # 4. BABAK 3 (33.88 - 47.82s): Sped-up organic chirp ping, "?" pop, deep Kraken abyssal swell
    add_sfx(buf, sr, 36.20, make_sonar_ping(sr, 1640.0, 0.55), gain=0.11, pan=-0.20)
    add_sfx(buf, sr, 39.75, make_pop(sr, 560.0, 0.14), gain=0.18, pan=-0.15)
    add_sfx(buf, sr, 42.10, make_bloop_sub_sweep(sr, 3.40), gain=0.17, pan=0.15)
    add_sfx(buf, sr, 47.52, make_whoosh(sr, 0.36), gain=0.20, pan=0.0)

    # 5. BABAK 4 (47.82 - 63.10s): Antarctica discovery chime when waveforms MATCH!
    add_sfx(buf, sr, 54.40, make_sonar_ping(sr, 1120.0, 0.65), gain=0.10, pan=-0.18)
    add_sfx(buf, sr, 58.65, make_chime(sr, 880.0, 0.90), gain=0.18, pan=0.0)
    add_sfx(buf, sr, 59.10, make_pop(sr, 680.0, 0.14), gain=0.15, pan=0.22)
    add_sfx(buf, sr, 62.80, make_whoosh(sr, 0.36), gain=0.20, pan=0.0)

    # 6. BABAK 5 (63.10 - 81.08s): Dramatic Antarctic glacier fracture cracks + icequake rumble!
    add_sfx(buf, sr, 66.85, make_ice_crack(sr, 0.55, seed=511), gain=0.18, pan=-0.12)
    add_sfx(buf, sr, 70.10, make_ice_crack(sr, 0.50, seed=512), gain=0.16, pan=0.05)
    add_sfx(buf, sr, 72.12, make_ice_crack(sr, 0.68, seed=513), gain=0.26, pan=0.0)
    add_sfx(buf, sr, 72.25, make_icequake_rumble(sr, 4.60), gain=0.24, pan=0.0)
    add_sfx(buf, sr, 75.80, make_bloop_sub_sweep(sr, 3.20), gain=0.18, pan=0.15)
    add_sfx(buf, sr, 80.78, make_whoosh(sr, 0.36), gain=0.18, pan=0.0)

    # 7. BABAK 6 (81.08 - 95.50s): Gentle ocean wonder chime + mysterious final abyssal glint ping!
    add_sfx(buf, sr, 88.60, make_chime(sr, 659.25, 0.85), gain=0.12, pan=0.0)
    add_sfx(buf, sr, 92.85, make_sonar_ping(sr, 1520.0, 1.15), gain=0.13, pan=0.28)

    buf = np.clip(buf, -0.95, 0.95)
    pcm = (buf * 32767.0).astype(np.int16)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated full {duration:.2f}s The Bloop Atmospheric SFX+BGM WAV: {out_wav}", flush=True)


def build_full(duration: float, fps: int):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "bloop_full_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "bloop_full_audio_95s.m4a"
    out_mp4 = OUTPUT_DIR / "suara_misterius_the_bloop_final.mp4"

    generate_full_sfx_bgm_wav(sfx_wav, duration)

    # Mix 100% verbatim official MP3 (crystal clear narration) + balanced atmospheric SFX/BGM bed
    filter_complex = (
        f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,apad=whole_dur={duration:.3f},volume=1.10[vo];"
        f"[1:a]atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,volume=0.78[sfx];"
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
    parser.add_argument("--duration", type=float, default=95.50)
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()
    build_full(args.duration, args.fps)
