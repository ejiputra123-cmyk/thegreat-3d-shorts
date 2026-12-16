import argparse
import subprocess
import wave
from pathlib import Path
import numpy as np
import imageio_ffmpeg

WORKSPACE = Path(__file__).resolve().parent.parent
ASSETS_AUDIO = WORKSPACE / "assets" / "audio" / "qwerty_voiceover_full.mp3"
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


def synth_key_tap(pitch=920.0, seed=1):
    dur = 0.08
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(seed)
    click = rng.normal(0, 1, n) * np.exp(-t * 145)
    body = np.sin(2 * np.pi * pitch * t) * np.exp(-t * 50)
    return (click * 0.45 + body * 0.65) * 0.7


def synth_typewriter_clack(seed=10):
    """Crisp mechanical vintage typewriter strike (klak!)."""
    dur = 0.11
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(seed)
    impact = rng.normal(0, 1, n) * np.exp(-t * 95)
    metal = (
        np.sin(2 * np.pi * 1650 * t) * np.exp(-t * 58)
        + 0.6 * np.sin(2 * np.pi * 640 * t) * np.exp(-t * 42)
    )
    return (impact * 0.62 + metal * 0.48) * 0.85


def synth_typewriter_ding(f0=2093.0, dur=1.15):
    """Classic bright typewriter carriage-return bell (TING!)."""
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    bell = (
        1.0 * np.sin(2 * np.pi * f0 * t) * np.exp(-t * 3.8)
        + 0.38 * np.sin(2 * np.pi * (f0 * 2.02) * t) * np.exp(-t * 6.5)
        + 0.22 * np.sin(2 * np.pi * (f0 * 2.76) * t) * np.exp(-t * 9.5)
    )
    return bell * np.minimum(1.0, t / 0.003) * 0.62


def synth_metal_krak():
    """Sharp metallic collision & jam (KRAK!)."""
    dur = 0.48
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(404)
    crash = rng.normal(0, 1, n) * np.exp(-t * 48)
    clang = (
        np.sin(2 * np.pi * 520 * t) * np.exp(-t * 11)
        + 0.8 * np.sin(2 * np.pi * 1180 * t) * np.exp(-t * 16)
        + 0.6 * np.sin(2 * np.pi * 1950 * t) * np.exp(-t * 24)
        + 0.9 * np.sin(2 * np.pi * 135 * t) * np.exp(-t * 20)
    )
    return (crash * 0.58 + clang * 0.52) * 0.92


def synth_pop(pitch=520.0):
    dur = 0.14
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = pitch * (1.0 + 0.85 * np.exp(-t * 40))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(phase) * np.exp(-t * 28) * 0.68


def synth_clock_tick(pitch=1450.0):
    dur = 0.045
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    return np.sin(2 * np.pi * pitch * t) * np.exp(-t * 110) * 0.55


def synth_shimmer(dur=1.4, f_start=440.0, f_end=880.0):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * (t / dur)) ** 0.9
    freq = f_start + (f_end - f_start) * (t / dur)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return (np.sin(phase) * 0.35 + np.sin(phase * 1.5) * 0.16) * env * 0.25


def synth_slide(dur=0.65, up=True):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * (t / dur)) ** 1.1
    f = (320 + 520 * (t / dur)) if up else (760 - 520 * (t / dur))
    phase = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(phase) * env * 0.42


def synth_whip_whoosh(dur=0.45, seed=888):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(seed)
    noise = rng.normal(0, 1, n)
    smooth = np.convolve(noise, np.ones(18) / 18.0, mode="same")
    low = np.convolve(noise, np.ones(120) / 120.0, mode="same")
    band = (smooth - low) * 3.0
    env = np.sin(np.pi * (t / dur)) ** 1.6
    sweep_f = 540 - 360 * (t / dur)
    sweep = np.sin(2 * np.pi * np.cumsum(sweep_f) / SR) * 0.28
    return (band * 0.6 + sweep) * env * 0.72


def synth_subtle_bgm(duration: float):
    """Playful warm lo-fi marimba/plucked explainer groove across all 97s (104 BPM)."""
    n = int(round(duration * SR))
    t = np.linspace(0, duration, n, endpoint=False)
    bed = np.zeros(n, dtype=np.float64)

    chords = [
        [293.66, 369.99, 440.00, 554.37],  # Dmaj7
        [246.94, 293.66, 369.99, 440.00],  # Bm7
        [196.00, 246.94, 293.66, 369.99],  # Gmaj7
        [220.00, 277.18, 329.63, 392.00],  # A7
    ]
    step = 0.577
    for i in range(int(duration / step) + 1):
        t0 = i * step
        chord = chords[(i // 4) % len(chords)]
        note_f = chord[i % len(chord)]
        idx0 = int(round(t0 * SR))
        ln = min(int(0.50 * SR), n - idx0)
        if ln <= 0:
            continue
        lt = np.linspace(0, ln / SR, ln, endpoint=False)
        env = np.minimum(1.0, lt / 0.012) * np.exp(-lt * 5.4)
        tone = (
            np.sin(2 * np.pi * note_f * lt) * 0.76
            + np.sin(2 * np.pi * note_f * 2.0 * lt) * 0.16 * np.exp(-lt * 10.0)
        )
        bed[idx0 : idx0 + ln] += tone * env * 0.11

        if i % 4 == 0:
            bln = min(int(2.1 * SR), n - idx0)
            bt = np.linspace(0, bln / SR, bln, endpoint=False)
            benv = np.minimum(1.0, bt / 0.04) * np.exp(-bt * 1.45)
            bed[idx0 : idx0 + bln] += np.sin(2 * np.pi * (chord[0] * 0.5) * bt) * benv * 0.14

    fade_in = np.minimum(1.0, t / 0.45)
    fade_out = np.minimum(1.0, np.maximum(0.0, (duration - t) / 1.4))
    return bed * fade_in * fade_out


def generate_full_sfx_wav(duration: float, wav_path: Path):
    n = int(round(duration * SR))
    stereo = np.zeros((n, 2), dtype=np.float64)

    bgm = synth_subtle_bgm(duration)
    stereo[:, 0] += bgm * 0.27
    stereo[:, 1] += bgm * 0.27

    # --- BABAK 1 (0.00s - 17.60s) ---
    for idx, tap_t in enumerate([0.45, 0.72, 1.05, 1.85, 2.18, 2.52]):
        add_mono(stereo, tap_t, synth_key_tap(860 + idx * 45, idx + 1), gain=0.30, pan=0.15 if idx >= 3 else 0.0)
    for i, qt in enumerate([5.46, 5.92, 6.50, 6.96, 7.42, 7.74]):
        add_mono(stereo, qt, synth_pop(440 + i * 70), gain=0.45, pan=-0.35 + i * 0.14)
    for i in range(6):
        add_mono(stereo, 8.45 + i * 0.08, synth_pop(520 + i * 55), gain=0.38, pan=-0.35 + i * 0.14)
    add_mono(stereo, 9.15, synth_pop(780), gain=0.42, pan=0.25)
    for i in range(6):
        add_mono(stereo, 11.45 + i * 0.09, synth_key_tap(680 + (i % 3) * 180, 20 + i), gain=0.40, pan=-0.3 + i * 0.12)
    add_mono(stereo, 12.25, synth_shimmer(4.45, 620, 320), gain=0.46)
    tick_t = 12.60
    step = 0.26
    idx = 0
    while tick_t < 16.45:
        add_mono(stereo, tick_t, synth_clock_tick(1250 if idx % 2 == 0 else 1680), gain=0.30)
        tick_t += step
        step = max(0.085, step * 0.90)
        idx += 1
    add_mono(stereo, 16.48, synth_pop(660), gain=0.42)
    add_mono(stereo, 17.15, synth_whip_whoosh(0.45, 101), gain=0.56, pan=0.15)

    # --- BABAK 2 (17.60s - 45.90s): Vintage Typewriter Clacks + KRAK! Jam ---
    # Shot 2B & 2C fast klak-klak-klak! (28.9s - 41.9s)
    clack_t = 28.90
    c_idx = 0
    while clack_t < 42.10:
        add_mono(stereo, clack_t, synth_typewriter_clack(100 + c_idx), gain=0.36, pan=-0.15 + (c_idx % 4) * 0.1)
        if c_idx == 14:
            add_mono(stereo, clack_t + 0.08, synth_typewriter_ding(1980.0, 0.85), gain=0.38)
        clack_t += 0.26 if clack_t < 38.8 else 0.14
        c_idx += 1
    # KRAK! Typebar collision jam at 42.35s!
    add_mono(stereo, 42.35, synth_metal_krak(), gain=0.72)

    # --- BABAK 3 (45.90s - 65.70s): AHA! Lightbulb + Key Pops + Smooth Dance + QWERTY ---
    add_mono(stereo, 46.30, synth_typewriter_ding(1568.0, 1.0), gain=0.44, pan=0.2)
    for i in range(6):
        add_mono(stereo, 48.80 + i * 0.24, synth_pop(460 + i * 65), gain=0.42, pan=-0.35 + i * 0.14)
    # Smooth alternating typewriter klak-klak-TING! (53.4s - 57.9s)
    for k in range(14):
        st = 53.40 + k * 0.31
        add_mono(stereo, st, synth_typewriter_clack(200 + k), gain=0.34, pan=-0.3 if k % 2 == 0 else 0.3)
    add_mono(stereo, 57.65, synth_typewriter_ding(2093.0, 1.1), gain=0.45)
    # Hero Golden QWERTY wave shimmer (58.3s)
    for i in range(6):
        add_mono(stereo, 58.30 + i * 0.14, synth_pop(540 + i * 75), gain=0.38, pan=-0.3 + i * 0.12)
    add_mono(stereo, 65.28, synth_whip_whoosh(0.45, 303), gain=0.56, pan=0.15)

    # --- BABAK 4 (65.70s - 84.95s): Digital Chip + Classroom Chatter + Dvorak Gag ---
    add_mono(stereo, 66.35, synth_shimmer(1.50, 480, 920), gain=0.38)
    # Classroom lively typing chatter (72.4s - 80.2s)
    for k in range(28):
        st = 72.45 + k * 0.27
        add_mono(stereo, st, synth_key_tap(780 + (k % 5) * 90, 300 + k), gain=0.22, pan=-0.4 + (k % 5) * 0.2)
    # Dvorak slide-in (80.70s) & comical shove-out (82.90s)!
    add_mono(stereo, 80.70, synth_slide(0.65, up=True), gain=0.42, pan=0.3)
    add_mono(stereo, 82.90, synth_slide(0.65, up=False), gain=0.46, pan=0.35)

    # --- BABAK 5 (84.95s - 97.00s): Modern Thumb Taps + Ghostly 1870s Typewriter Echoes! ---
    for k in range(24):
        st = 85.20 + k * 0.42
        if st > 95.60:
            break
        add_mono(stereo, st, synth_key_tap(960 if k % 2 == 0 else 1080, 500 + k), gain=0.26, pan=-0.2 if k % 2 == 0 else 0.2)
        if st >= 89.20:
            # Soft ghostly vintage typewriter clack echoing right behind each modern thumb tap!
            add_mono(stereo, st + 0.02, synth_typewriter_clack(600 + k), gain=0.24, pan=-0.25 if k % 2 == 0 else 0.25)
    # Gentle nostalgic final carriage-bell TING! right on "tabrakan!"
    add_mono(stereo, 95.55, synth_typewriter_ding(1760.0, 1.35), gain=0.38)

    stereo = np.tanh(stereo * 0.95)
    pcm = (np.clip(stereo, -1.0, 1.0) * 32767.0).astype(np.int16)

    wav_path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(wav_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated full QWERTY SFX+BGM WAV: {wav_path} ({duration:.2f}s)")


def mix_audio_and_mux(duration: float, fps: int, audio_only: bool = False):
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "qwerty_full_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "qwerty_full_audio_90s.m4a"
    out_mp4 = OUTPUT_DIR / "kenapa_keyboard_qwerty_90s.mp4"
    frames_pattern = OUTPUT_DIR / "frames_qwerty_full" / "frame_%04d.jpg"

    generate_full_sfx_wav(duration, sfx_wav)

    filter_complex = (
        f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,"
        f"apad=whole_dur={duration:.3f},atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,"
        f"volume=1.18[vo];"
        f"[1:a]atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,volume=0.84[sfx];"
        f"[vo][sfx]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,"
        f"alimiter=limit=0.95[aout]"
    )
    subprocess.run([
        ffmpeg, "-y",
        "-i", str(ASSETS_AUDIO),
        "-i", str(sfx_wav),
        "-filter_complex", filter_complex,
        "-map", "[aout]",
        "-c:a", "aac", "-b:a", "192k",
        str(mixed_m4a),
    ], check=True)
    print(f"[Audio] Mixed full 97s audio ready: {mixed_m4a}")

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
    print(f"[Video] Exported FINAL 90s QWERTY MP4: {out_mp4}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--duration", type=float, default=97.00)
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--audio-only", action="store_true")
    args = parser.parse_args()
    mix_audio_and_mux(args.duration, args.fps, audio_only=args.audio_only)
