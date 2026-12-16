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
    dur = 0.09
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(seed)
    click = rng.normal(0, 1, n) * np.exp(-t * 140)
    body = np.sin(2 * np.pi * pitch * t) * np.exp(-t * 48)
    return (click * 0.45 + body * 0.65) * 0.7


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


def synth_time_rewind_sweep(dur=4.4):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * (t / dur)) ** 0.8
    # Dreamy descending reverse-time shimmer
    freq = 620 - 300 * (t / dur) + 35 * np.sin(2 * np.pi * 6.5 * t)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return (np.sin(phase) * 0.35 + np.sin(phase * 1.5) * 0.16) * env * 0.25


def synth_whip_whoosh(dur=0.45):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(888)
    noise = rng.normal(0, 1, n)
    smooth = np.convolve(noise, np.ones(18) / 18.0, mode="same")
    low = np.convolve(noise, np.ones(120) / 120.0, mode="same")
    band = (smooth - low) * 3.0
    env = np.sin(np.pi * (t / dur)) ** 1.6
    sweep_f = 540 - 360 * (t / dur)
    sweep = np.sin(2 * np.pi * np.cumsum(sweep_f) / SR) * 0.28
    return (band * 0.6 + sweep) * env * 0.72


def synth_subtle_bgm(duration: float):
    """Warm playful marimba/plucked lo-fi explainer groove (104 BPM)."""
    n = int(round(duration * SR))
    t = np.linspace(0, duration, n, endpoint=False)
    bed = np.zeros(n, dtype=np.float64)

    chords = [
        [293.66, 369.99, 440.00, 554.37],  # Dmaj7
        [246.94, 293.66, 369.99, 440.00],  # Bm7
        [196.00, 246.94, 293.66, 369.99],  # Gmaj7
        [220.00, 277.18, 329.63, 392.00],  # A7
    ]
    step = 0.577  # ~104 BPM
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
    fade_out = np.minimum(1.0, np.maximum(0.0, (duration - t) / 0.45))
    return bed * fade_in * fade_out


def generate_sfx_wav(duration: float, wav_path: Path):
    n = int(round(duration * SR))
    stereo = np.zeros((n, 2), dtype=np.float64)

    bgm = synth_subtle_bgm(duration)
    stereo[:, 0] += bgm * 0.27
    stereo[:, 1] += bgm * 0.27

    # Subtle modern keyboard/phone tap-taps during opening (0.5s - 2.9s)
    for idx, tap_t in enumerate([0.45, 0.72, 1.05, 1.85, 2.18, 2.52]):
        add_mono(stereo, tap_t, synth_key_tap(860 + idx * 45, idx + 1), gain=0.32, pan=0.15 if idx >= 3 else 0.0)

    # Exact Q-W-E-R-T-Y ascending pop pips!
    qwerty_times = [5.46, 5.92, 6.50, 6.96, 7.42, 7.74]
    for i, qt in enumerate(qwerty_times):
        add_mono(stereo, qt, synth_pop(440 + i * 70), gain=0.45, pan=-0.35 + i * 0.14)

    # A-B-C-D-E-F keycap pop flip + curiosity pop ("?")
    for i in range(6):
        add_mono(stereo, 8.45 + i * 0.08, synth_pop(520 + i * 55), gain=0.38, pan=-0.35 + i * 0.14)
    add_mono(stereo, 9.15, synth_pop(780), gain=0.42, pan=0.25)

    # Scramble rattle back to QWERTY (11.45s - 12.05s)
    for i in range(6):
        add_mono(stereo, 11.45 + i * 0.09, synth_key_tap(680 + (i % 3) * 180, 20 + i), gain=0.42, pan=-0.3 + i * 0.12)

    # Shot 1C: Time-travel rewind sweep + accelerating vintage clock ticks (12.4s - 16.5s)
    add_mono(stereo, 12.25, synth_time_rewind_sweep(4.45), gain=0.48)
    tick_t = 12.60
    step = 0.26
    idx = 0
    while tick_t < 16.45:
        add_mono(stereo, tick_t, synth_clock_tick(1250 if idx % 2 == 0 else 1680), gain=0.32)
        tick_t += step
        step = max(0.085, step * 0.90)
        idx += 1
    # Clean final lock chime on 1870!
    add_mono(stereo, 16.48, synth_pop(660), gain=0.44)

    # Fast horizontal whip-pan whoosh at 17.15s!
    add_mono(stereo, 17.15, synth_whip_whoosh(0.45), gain=0.58, pan=0.15)

    stereo = np.tanh(stereo * 0.95)
    pcm = (np.clip(stereo, -1.0, 1.0) * 32767.0).astype(np.int16)

    wav_path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(wav_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated QWERTY Babak 1 SFX+BGM WAV: {wav_path} ({duration:.2f}s)")


def mix_audio_and_mux(duration: float, fps: int, audio_only: bool = False):
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "qwerty_demo_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "qwerty_demo_audio_15s.m4a"
    out_mp4 = OUTPUT_DIR / "qwerty_demo_15s.mp4"
    frames_pattern = OUTPUT_DIR / "frames_qwerty_demo" / "frame_%04d.jpg"

    generate_sfx_wav(duration, sfx_wav)

    fade_start = max(0.0, duration - 0.14)
    filter_complex = (
        f"[0:a]atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,"
        f"aformat=sample_rates=44100:channel_layouts=stereo,"
        f"volume=1.18,afade=t=out:st={fade_start:.3f}:d=0.14[vo];"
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
    print(f"[Audio] Mixed QWERTY Babak 1 audio ready: {mixed_m4a}")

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
    print(f"[Video] Exported QWERTY Demo MP4: {out_mp4}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--duration", type=float, default=17.60)
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--audio-only", action="store_true")
    args = parser.parse_args()
    mix_audio_and_mux(args.duration, args.fps, audio_only=args.audio_only)
