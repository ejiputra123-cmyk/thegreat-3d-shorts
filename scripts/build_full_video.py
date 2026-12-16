import argparse
import subprocess
import wave
from pathlib import Path
import numpy as np
import imageio_ffmpeg

WORKSPACE = Path(__file__).resolve().parent.parent
ASSETS_AUDIO = WORKSPACE / "assets" / "audio" / "voiceover_full.mp3"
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


def synth_button_click():
    dur = 0.22
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    click = np.sin(2 * np.pi * 1850 * t) * np.exp(-t * 85)
    pip = np.sin(2 * np.pi * 1175 * t) * np.exp(-t * 22) * 0.65
    pip2 = np.sin(2 * np.pi * 1760 * t) * np.exp(-np.maximum(0, t - 0.03) * 26) * (t >= 0.03) * 0.45
    return click * 0.55 + pip + pip2


def synth_door_slide(dur=0.82, closing=False):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(42 if not closing else 99)
    noise = rng.normal(0, 1, n)
    smooth = np.convolve(noise, np.ones(28) / 28.0, mode="same")
    very_low = np.convolve(noise, np.ones(160) / 160.0, mode="same")
    band = (smooth - very_low) * 2.5
    env = np.sin(np.pi * (t / dur)) ** 1.3
    motor = np.sin(2 * np.pi * (145 + (30 if not closing else -25) * (t / dur)) * t) * 0.14
    sig = (band * 0.35 + motor) * env
    if closing:
        thud_t = np.maximum(0, t - (dur - 0.10))
        thud_mask = t >= (dur - 0.10)
        sig += np.sin(2 * np.pi * 92 * thud_t) * np.exp(-thud_t * 36) * thud_mask * 0.65
    return sig


def synth_elevator_ting(f0=1567.98, dur=1.45):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    bell = (
        1.00 * np.sin(2 * np.pi * f0 * t) * np.exp(-t * 3.0)
        + 0.42 * np.sin(2 * np.pi * (f0 * 2.0) * t) * np.exp(-t * 5.0)
        + 0.24 * np.sin(2 * np.pi * (f0 * 2.756) * t) * np.exp(-t * 7.5)
        + 0.14 * np.sin(2 * np.pi * (f0 * 4.07) * t) * np.exp(-t * 14.0)
    )
    attack = np.minimum(1.0, t / 0.004)
    return bell * attack * 0.65


def synth_shaft_hum(dur=3.0, base_f=68.0):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.minimum(1.0, t / 0.45) * np.minimum(1.0, (dur - t) / 0.45)
    hum = (
        0.55 * np.sin(2 * np.pi * base_f * t)
        + 0.30 * np.sin(2 * np.pi * base_f * 2 * t)
        + 0.15 * np.sin(2 * np.pi * base_f * 3 * t)
    )
    return hum * env * 0.22


def synth_shimmer(dur=1.2, f_start=440.0, f_end=880.0):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * (t / dur)) ** 1.1
    freq = f_start + (f_end - f_start) * (t / dur)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return (np.sin(phase) * 0.35 + np.sin(phase * 1.5) * 0.18) * env * 0.25


def synth_whip_whoosh(dur=0.42, seed=777):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(seed)
    noise = rng.normal(0, 1, n)
    smooth = np.convolve(noise, np.ones(18) / 18.0, mode="same")
    low = np.convolve(noise, np.ones(120) / 120.0, mode="same")
    band = (smooth - low) * 3.0
    env = np.sin(np.pi * (t / dur)) ** 1.6
    sweep_f = 520 - 340 * (t / dur)
    sweep = np.sin(2 * np.pi * np.cumsum(sweep_f) / SR) * 0.28
    return (band * 0.6 + sweep) * env * 0.72


def synth_pop(pitch=520.0):
    dur = 0.14
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = pitch * (1.0 + 0.85 * np.exp(-t * 40))
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(phase) * np.exp(-t * 28) * 0.65


def synth_heavy_thoom():
    dur = 0.65
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = 125 * np.exp(-t * 4.5) + 46
    phase = 2 * np.pi * np.cumsum(freq) / SR
    return np.sin(phase) * np.exp(-t * 5.2) * 0.75


def synth_cable_snap(seed=10):
    dur = 0.32
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(seed)
    crack = rng.normal(0, 1, n) * np.exp(-t * 55)
    # Metallic twang drop
    twang_f = 1250 * np.exp(-t * 14) + 210
    twang = np.sin(2 * np.pi * np.cumsum(twang_f) / SR) * np.exp(-t * 11)
    return (crack * 0.7 + twang * 0.65) * 0.85


def synth_metal_clank():
    dur = 0.45
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(321)
    hit = rng.normal(0, 1, n) * np.exp(-t * 65)
    # Inharmonic metallic clang partials
    clang = (
        np.sin(2 * np.pi * 412 * t) * np.exp(-t * 11)
        + 0.7 * np.sin(2 * np.pi * 928 * t) * np.exp(-t * 15)
        + 0.5 * np.sin(2 * np.pi * 1640 * t) * np.exp(-t * 22)
        + 0.8 * np.sin(2 * np.pi * 115 * t) * np.exp(-t * 24)
    )
    return (hit * 0.55 + clang * 0.45) * 0.85


def synth_brake_grind(dur=1.25):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(555)
    noise = rng.normal(0, 1, n)
    # High metallic friction hiss + resonant screech
    smooth = np.convolve(noise, np.ones(6) / 6.0, mode="same")
    low = np.convolve(noise, np.ones(45) / 45.0, mode="same")
    band = (smooth - low) * 2.4
    screech = np.sin(2 * np.pi * (1480 - 420 * (t / dur)) * t) * 0.25
    env = np.minimum(1.0, t / 0.08) * np.exp(-t * 1.8)
    # Hard stop thud near t=0.85s
    thud_t = np.maximum(0, t - 0.80)
    thud = np.sin(2 * np.pi * 78 * thud_t) * np.exp(-thud_t * 22) * (t >= 0.80) * 0.9
    return (band * 0.4 + screech) * env + thud


def synth_alarm_pulse(dur=0.22):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * (t / dur))
    return np.sin(2 * np.pi * 740 * t) * env * 0.28


def synth_subtle_bgm(duration: float):
    """Warm, ultra-clean lo-fi explainer plucks + soft bass pad across all 92.8s (ducks subtly in Act 4 crisis!)."""
    n = int(round(duration * SR))
    t = np.linspace(0, duration, n, endpoint=False)
    bed = np.zeros(n, dtype=np.float64)

    chords = [
        [261.63, 329.63, 392.00, 493.88],  # Cmaj7
        [220.00, 261.63, 329.63, 392.00],  # Am7
        [174.61, 220.00, 261.63, 329.63],  # Fmaj7
        [196.00, 246.94, 293.66, 329.63],  # G6
    ]
    step = 0.60  # 100 BPM
    num_steps = int(duration / step) + 1
    for i in range(num_steps):
        t0 = i * step
        # Switch to tense minor feel during Act 4 crisis (58.0s - 72.3s)
        if 58.0 <= t0 < 72.3:
            chord = [220.00, 261.63, 329.63, 311.13]  # Am tense
        else:
            chord = chords[(i // 4) % len(chords)]
        note_f = chord[i % len(chord)]
        idx0 = int(round(t0 * SR))
        note_dur = 0.55
        ln = min(int(note_dur * SR), n - idx0)
        if ln <= 0:
            continue
        lt = np.linspace(0, ln / SR, ln, endpoint=False)
        env = np.minimum(1.0, lt / 0.012) * np.exp(-lt * 5.2)
        tone = (
            np.sin(2 * np.pi * note_f * lt) * 0.75
            + np.sin(2 * np.pi * note_f * 2.0 * lt) * 0.16 * np.exp(-lt * 10.0)
        )
        bed[idx0 : idx0 + ln] += tone * env * 0.11

        if i % 4 == 0:
            bass_dur = 2.2
            bln = min(int(bass_dur * SR), n - idx0)
            bt = np.linspace(0, bln / SR, bln, endpoint=False)
            benv = np.minimum(1.0, bt / 0.04) * np.exp(-bt * 1.4)
            bed[idx0 : idx0 + bln] += np.sin(2 * np.pi * (chord[0] * 0.5) * bt) * benv * 0.14

    fade_in = np.minimum(1.0, t / 0.5)
    fade_out = np.minimum(1.0, np.maximum(0.0, (duration - t) / 1.4))
    return bed * fade_in * fade_out


def generate_full_sfx_wav(duration: float, wav_path: Path):
    n = int(round(duration * SR))
    stereo = np.zeros((n, 2), dtype=np.float64)

    # Subtle musical explainer bed
    bgm = synth_subtle_bgm(duration)
    stereo[:, 0] += bgm * 0.27
    stereo[:, 1] += bgm * 0.27

    # --- BABAK 1 (0.00s - 15.80s) ---
    add_mono(stereo, 2.40, synth_button_click(), gain=0.45, pan=0.25)
    add_mono(stereo, 3.15, synth_door_slide(0.85, closing=False), gain=0.38)
    add_mono(stereo, 6.80, synth_door_slide(0.75, closing=True), gain=0.42)
    add_mono(stereo, 7.60, synth_shaft_hum(2.90, 68), gain=0.40)
    add_mono(stereo, 10.52, synth_elevator_ting(), gain=0.52)
    add_mono(stereo, 12.55, synth_shimmer(1.55, 440, 880), gain=0.38)
    add_mono(stereo, 12.80, synth_shaft_hum(2.80, 64), gain=0.34)
    add_mono(stereo, 15.40, synth_whip_whoosh(0.42, 101), gain=0.55, pan=0.15)

    # --- BABAK 2 (15.80s - 34.05s) ---
    add_mono(stereo, 17.50, synth_pop(280), gain=0.38)
    add_mono(stereo, 21.65, synth_whip_whoosh(0.55, 202), gain=0.36)
    add_mono(stereo, 22.40, synth_shaft_hum(3.20, 76), gain=0.42)
    add_mono(stereo, 25.85, synth_shimmer(1.10, 520, 1040), gain=0.36)
    # 5 ascending pops for the 5 backup safety cables + Engineer cheer pip!
    for i in range(5):
        add_mono(stereo, 30.40 + i * 0.22, synth_pop(440 + i * 95), gain=0.46, pan=-0.2 + i * 0.1)
    add_mono(stereo, 31.55, synth_elevator_ting(1318.5, 0.75), gain=0.28, pan=0.35)
    add_mono(stereo, 33.72, synth_whip_whoosh(0.42, 303), gain=0.55, pan=0.2)

    # --- BABAK 3 (34.05s - 58.00s) ---
    add_mono(stereo, 37.80, synth_heavy_thoom(), gain=0.46, pan=0.2)
    add_mono(stereo, 43.00, synth_shimmer(1.85, 220, 340), gain=0.34)
    add_mono(stereo, 45.05, synth_shimmer(1.80, 340, 220), gain=0.34)
    add_mono(stereo, 50.20, synth_shaft_hum(7.30, 82), gain=0.26)
    add_mono(stereo, 53.40, synth_shimmer(1.30, 580, 960), gain=0.34)
    add_mono(stereo, 57.66, synth_whip_whoosh(0.42, 404), gain=0.58, pan=-0.15)

    # --- BABAK 4 (58.00s - 79.95s) ---
    snap_times = [58.42, 58.78, 59.12, 59.46, 59.80, 60.15]
    for idx, st in enumerate(snap_times):
        add_mono(stereo, st, synth_cable_snap(50 + idx), gain=0.52, pan=-0.3 + idx * 0.12)
    # Subtle tension alarm pulses during emergency descent (soft under voice)
    for ap in np.arange(58.6, 71.2, 1.4):
        add_mono(stereo, float(ap), synth_alarm_pulse(), gain=0.22, pan=-0.25)
    add_mono(stereo, 67.50, synth_shimmer(2.60, 240, 680), gain=0.30)
    # CLANK! Overspeed governor lock at 70.15s + mechanical brake grind & hard stop!
    add_mono(stereo, 70.15, synth_metal_clank(), gain=0.68, pan=0.25)
    add_mono(stereo, 71.05, synth_brake_grind(1.35), gain=0.62, pan=0.20)
    add_mono(stereo, 72.45, synth_elevator_ting(1046.5, 0.90), gain=0.30)
    add_mono(stereo, 75.85, synth_heavy_thoom(), gain=0.42)
    add_mono(stereo, 76.20, synth_shaft_hum(3.50, 55), gain=0.32)

    # --- BABAK 5 (79.95s - 92.80s) ---
    add_mono(stereo, 79.90, synth_shimmer(1.40, 330, 660), gain=0.34)
    add_mono(stereo, 82.68, synth_elevator_ting(1567.98, 1.60), gain=0.54)
    add_mono(stereo, 82.85, synth_door_slide(0.85, closing=False), gain=0.36)
    add_mono(stereo, 85.80, synth_shaft_hum(6.20, 74), gain=0.20)

    stereo = np.tanh(stereo * 0.95)
    pcm = (np.clip(stereo, -1.0, 1.0) * 32767.0).astype(np.int16)

    wav_path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(wav_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated full SFX+BGM WAV: {wav_path} ({duration:.2f}s)")


def mix_audio_and_mux(duration: float, fps: int, audio_only: bool = False):
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "full_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "full_audio_90s.m4a"
    out_mp4 = OUTPUT_DIR / "cara_kerja_lift_90s.mp4"
    frames_pattern = OUTPUT_DIR / "frames_full" / "frame_%04d.jpg"

    generate_full_sfx_wav(duration, sfx_wav)

    # Pad voiceover cleanly to full 92.80s so closing 1.0s hold has smooth musical BGM tail!
    filter_complex = (
        f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,"
        f"apad=whole_dur={duration:.3f},atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,"
        f"volume=1.18[vo];"
        f"[1:a]atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,volume=0.84[sfx];"
        f"[vo][sfx]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,"
        f"alimiter=limit=0.95[aout]"
    )
    cmd_audio = [
        ffmpeg, "-y",
        "-i", str(ASSETS_AUDIO),
        "-i", str(sfx_wav),
        "-filter_complex", filter_complex,
        "-map", "[aout]",
        "-c:a", "aac", "-b:a", "192k",
        str(mixed_m4a),
    ]
    subprocess.run(cmd_audio, check=True)
    print(f"[Audio] Mixed full 92.8s audio ready: {mixed_m4a}")

    if audio_only:
        return

    cmd_mux = [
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
    ]
    subprocess.run(cmd_mux, check=True)
    print(f"[Video] Exported FINAL 90s MP4: {out_mp4}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--duration", type=float, default=92.80)
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--audio-only", action="store_true")
    args = parser.parse_args()
    mix_audio_and_mux(args.duration, args.fps, audio_only=args.audio_only)
