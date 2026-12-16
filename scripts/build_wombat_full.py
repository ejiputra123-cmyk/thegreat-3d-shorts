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


def synth_sparkle(f0=1568.0, dur=0.40):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = (
        np.sin(2 * np.pi * f0 * t) * np.exp(-t * 8.5)
        + 0.45 * np.sin(2 * np.pi * (f0 * 1.5) * t) * np.exp(-t * 13.0)
    )
    return sig * np.minimum(1.0, t / 0.004) * 0.44


def synth_pop(pitch=520.0):
    dur = 0.13
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = pitch * (1.0 + 0.9 * np.exp(-t * 42))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(phase) * np.exp(-t * 28) * 0.62


def synth_stamp_buzzer():
    """Soft comic buzzer + red stamp BAM!"""
    dur = 0.36
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(202)
    thump = np.sin(2 * np.pi * (120 * np.exp(-t * 12)) * t) * np.exp(-t * 18)
    buzz = (np.sin(2 * np.pi * 175 * t) + 0.5 * np.sin(2 * np.pi * 260 * t)) * np.exp(-t * 9) * 0.45
    slap = rng.normal(0, 1, n) * np.exp(-t * 80) * 0.35
    return (thump * 0.75 + buzz + slap) * 0.80


def synth_water_droplet(pitch=680.0):
    """Crisp bloop-pop water droplet extracted!"""
    dur = 0.16
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = pitch * (0.65 + 1.45 * (t / dur))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.sin(np.pi * (t / dur)) ** 0.8 * np.exp(-t * 10)
    return np.sin(phase) * env * 0.55


def synth_squish_press(dur=0.38):
    """Gentle cartoon mold press/squish pulse!"""
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = 210 + 130 * np.sin(np.pi * (t / dur))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.sin(np.pi * (t / dur)) ** 1.3
    return (np.sin(phase) * 0.55 + 0.25 * np.sin(phase * 2.0)) * env * 0.45


def synth_roll_fall():
    """Comic rolling wush-pluk! as sphere tumbles off rock."""
    dur = 1.65
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    # Descending whistle + soft pluk at end
    freq = 780 * np.exp(-t * 1.15) + 120
    phase = 2 * np.pi * np.cumsum(freq) / SR
    env = np.sin(np.pi * np.minimum(1.0, t / 1.45)) ** 1.1
    whistle = np.sin(phase) * env * 0.36
    # Little pluk at t=1.42s
    pluk = np.zeros(n)
    p_idx = int(1.38 * SR)
    p_len = min(int(0.18 * SR), n - p_idx)
    if p_len > 0:
        pt = np.linspace(0, p_len / SR, p_len, endpoint=False)
        pluk[p_idx : p_idx + p_len] = np.sin(2 * np.pi * (140 + 260 * np.exp(-pt * 30)) * pt) * np.exp(-pt * 22) * 0.65
    return whistle + pluk


def synth_solid_thud():
    """Satisfying solid THUD! as cube lands immovably on rock."""
    dur = 0.28
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(77)
    sub = np.sin(2 * np.pi * (95 * np.exp(-t * 9) + 45) * t) * np.exp(-t * 16)
    knock = rng.normal(0, 1, n) * np.exp(-t * 65) * 0.42
    return (sub * 0.95 + knock) * 0.90


def synth_whip_whoosh(dur=0.40, seed=901):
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
    return (band * 0.55 + sweep) * env * 0.70


def synth_tick(pitch=1350.0):
    dur = 0.045
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    return np.sin(2 * np.pi * pitch * t) * np.exp(-t * 110) * 0.48


def generate_full_sfx_bgm(duration: float, wav_path: Path):
    total_samples = int(round(duration * SR))
    buf = np.zeros((total_samples, 2), dtype=np.float64)

    # Gentle playful instrumental marimba/kalimba BGM bed across all 97s (very subtle under VO!)
    chord_prog = [
        [261.63, 329.63, 392.00, 440.00],  # C6
        [293.66, 349.23, 440.00, 523.25],  # Dm7
        [246.94, 293.66, 392.00, 493.88],  # G
        [261.63, 329.63, 392.00, 523.25],  # C
    ]
    beat = 0.50
    step = 0
    while step * beat < duration - 0.35:
        ts = step * beat
        bar = (step // 4) % len(chord_prog)
        f = chord_prog[bar][step % 4]
        ndur = 0.36
        tt = np.linspace(0, ndur, int(SR * ndur), endpoint=False)
        marimba = (
            np.sin(2 * np.pi * f * tt) * np.exp(-tt * 7.2)
            + 0.20 * np.sin(2 * np.pi * (f * 2.0) * tt) * np.exp(-tt * 15.0)
        ) * np.minimum(1.0, tt / 0.004)
        fade_out = 1.0 if ts < duration - 2.5 else max(0.0, (duration - ts) / 2.5)
        add_mono(buf, ts, marimba, gain=0.048 * fade_out, pan=-0.16 if step % 2 == 0 else 0.16)
        step += 1

    # --- ACT 1 (0.00 - 18.60s) ---
    add_mono(buf, 0.12, synth_sparkle(1568.0), gain=0.34, pan=0.0)
    add_mono(buf, 4.10, synth_sparkle(1760.0), gain=0.30, pan=0.1)
    add_mono(buf, 5.45, synth_pop(480.0), gain=0.45, pan=-0.2)
    add_mono(buf, 6.82, synth_pop(640.0), gain=0.42, pan=0.15)
    for i in range(24):
        ts = 8.85 + i * 0.215
        pitch = 420.0 + (i % 6) * 65.0 + (i // 6) * 35.0
        add_mono(buf, ts, synth_pop(pitch), gain=0.34, pan=-0.24 + (i % 3) * 0.24)
    add_mono(buf, 13.55, synth_sparkle(2093.0, 0.55), gain=0.40, pan=0.0)
    add_mono(buf, 15.72, synth_pop(460.0), gain=0.40, pan=0.25)
    add_mono(buf, 18.20, synth_whip_whoosh(0.40, seed=101), gain=0.66, pan=0.0)

    # --- ACT 2 (18.60 - 41.30s) ---
    add_mono(buf, 22.06, synth_stamp_buzzer(), gain=0.72, pan=0.1)       # SLAM! SALAH BESAR!
    add_mono(buf, 23.60, synth_pop(660.0), gain=0.46, pan=0.1)           # BULAT BIASA!
    add_mono(buf, 23.75, synth_sparkle(1568.0, 0.32), gain=0.30, pan=0.1)
    # 10-Meter uncoil + tape measure pop
    add_mono(buf, 29.40, synth_whip_whoosh(0.55, seed=202), gain=0.42, pan=0.0)
    add_mono(buf, 30.65, synth_pop(580.0), gain=0.45, pan=0.0)
    # Calendar rapid ticks ("berhari-hari")
    for i in range(12):
        add_mono(buf, 33.15 + i * 0.28, synth_tick(1250.0 + (i % 2) * 180), gain=0.30, pan=-0.25)
    # Blue water droplets extracted ("AIR DISERAP")
    for i in range(12):
        add_mono(buf, 35.40 + i * 0.42, synth_water_droplet(620.0 + (i % 4) * 110), gain=0.34, pan=-0.2 + (i % 3) * 0.2)
    add_mono(buf, 40.92, synth_whip_whoosh(0.40, seed=203), gain=0.66, pan=0.0)

    # --- ACT 3 (41.30 - 65.35s) ---
    add_mono(buf, 49.25, synth_pop(440.0), gain=0.42, pan=0.0)           # SISI KAKU
    add_mono(buf, 50.80, synth_pop(620.0), gain=0.42, pan=0.0)           # SISI LENTUR
    # 5 rhythmic contraction squish pulses (52.35s -> 60.25s)
    for i in range(5):
        pulse_t = 52.55 + i * 1.56
        add_mono(buf, pulse_t, synth_squish_press(0.42), gain=0.48, pan=0.0)
    # Mini factory cubes emerging + CETAKAN ALAMI sparkle
    for i in range(4):
        add_mono(buf, 60.65 + i * 1.10, synth_pop(520.0 + i * 60), gain=0.34, pan=-0.15 + i * 0.1)
    add_mono(buf, 61.55, synth_sparkle(1760.0, 0.55), gain=0.42, pan=0.0)
    add_mono(buf, 64.97, synth_whip_whoosh(0.40, seed=304), gain=0.66, pan=0.0)

    # --- ACT 4 (65.35 - 86.55s) ---
    add_mono(buf, 68.82, synth_pop(400.0), gain=0.38, pan=-0.2)          # Glasses pop on
    add_mono(buf, 71.35, synth_sparkle(1318.5, 0.40), gain=0.28, pan=0.2)# Scent ribbons rise
    add_mono(buf, 76.50, synth_roll_fall(), gain=0.58, pan=0.25)         # Round ball rolls off wush-pluk!
    add_mono(buf, 79.22, synth_solid_thud(), gain=0.78, pan=0.0)         # Cube lands THUD! rock solid!
    add_mono(buf, 83.62, synth_pop(540.0), gain=0.50, pan=0.18)          # Wooden sign pops!
    add_mono(buf, 85.22, synth_sparkle(1975.5, 0.50), gain=0.38, pan=0.1)# "INI WILAYAHKU!"
    add_mono(buf, 86.17, synth_whip_whoosh(0.40, seed=405), gain=0.66, pan=0.0)

    # --- ACT 5 (86.55 - 97.00s) ---
    add_mono(buf, 87.20, synth_sparkle(1568.0, 0.55), gain=0.34, pan=0.0)
    add_mono(buf, 91.20, synth_sparkle(1760.0, 0.55), gain=0.34, pan=-0.15)
    add_mono(buf, 95.85, synth_sparkle(2093.0, 0.85), gain=0.38, pan=0.0) # Warm finale chime

    buf = np.tanh(buf * 1.05) * 0.92
    pcm = np.clip(buf * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(str(wav_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated full 97s Wombat SFX+BGM WAV: {wav_path} ({duration:.2f}s)")


def build_full_video(duration: float, fps: int, audio_only: bool = False):
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "wombat_full_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "wombat_full_audio_97s.m4a"
    out_mp4 = OUTPUT_DIR / "kenapa_kotoran_wombat_kotak_final.mp4"
    frames_pattern = OUTPUT_DIR / "frames_wombat_full" / "frame_%04d.jpg"

    generate_full_sfx_bgm(duration, sfx_wav)

    # Strictly preserve 100% original ElevenLabs VO + soft SFX/BGM underneath!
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
    print(f"[Audio] Mixed full 97s ElevenLabs audio ready: {mixed_m4a}")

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
    print(f"[Video] Exported FINAL Wombat MP4: {out_mp4}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--duration", type=float, default=97.00)
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--audio-only", action="store_true")
    args = parser.parse_args()
    build_full_video(args.duration, args.fps, audio_only=args.audio_only)
