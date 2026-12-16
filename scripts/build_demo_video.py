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
    """Mix a mono numpy signal into stereo buffer buf (shape [N, 2]) with simple constant-power pan."""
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
    # Crisp tactile click transient + bright confirmation pip
    click = np.sin(2 * np.pi * 1850 * t) * np.exp(-t * 85)
    pip = np.sin(2 * np.pi * 1175 * t) * np.exp(-t * 22) * 0.65
    pip2 = np.sin(2 * np.pi * 1760 * t) * np.exp(-np.maximum(0, t - 0.03) * 26) * (t >= 0.03) * 0.45
    return (click * 0.55 + pip + pip2)


def synth_door_slide(dur=0.82, closing=False):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(42 if not closing else 99)
    noise = rng.normal(0, 1, n)
    # Smooth low-pass filtered pneumatic hiss via moving average
    kernel = np.ones(28) / 28.0
    smooth = np.convolve(noise, kernel, mode="same")
    # Subtract ultra-low rumble to keep it airy
    very_low = np.convolve(noise, np.ones(160) / 160.0, mode="same")
    band = (smooth - very_low) * 2.5

    env = np.sin(np.pi * (t / dur)) ** 1.3
    motor = np.sin(2 * np.pi * (145 + (30 if not closing else -25) * (t / dur)) * t) * 0.14
    sig = (band * 0.35 + motor) * env

    if closing:
        # Soft mechanical latch thud near end
        thud_t = np.maximum(0, t - (dur - 0.10))
        thud_mask = t >= (dur - 0.10)
        thud = np.sin(2 * np.pi * 92 * thud_t) * np.exp(-thud_t * 36) * thud_mask * 0.65
        sig += thud
    return sig


def synth_elevator_ting():
    """Classic crisp brass elevator arrival bell (TING!)."""
    dur = 1.45
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # G6 (~1568 Hz) + bright bell partials
    f0 = 1567.98
    bell = (
        1.00 * np.sin(2 * np.pi * f0 * t) * np.exp(-t * 3.1)
        + 0.42 * np.sin(2 * np.pi * (f0 * 2.0) * t) * np.exp(-t * 5.2)
        + 0.24 * np.sin(2 * np.pi * (f0 * 2.756) * t) * np.exp(-t * 7.8)
        + 0.14 * np.sin(2 * np.pi * (f0 * 4.07) * t) * np.exp(-t * 14.0)
    )
    attack = np.minimum(1.0, t / 0.004)
    return bell * attack * 0.65


def synth_shaft_hum(dur=3.0):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.minimum(1.0, t / 0.45) * np.minimum(1.0, (dur - t) / 0.45)
    hum = (
        0.55 * np.sin(2 * np.pi * 68 * t)
        + 0.30 * np.sin(2 * np.pi * 136 * t)
        + 0.15 * np.sin(2 * np.pi * 204 * t)
    )
    # Subtle airy shimmer
    shimmer = np.sin(2 * np.pi * (380 + 40 * np.sin(2 * np.pi * 0.6 * t)) * t) * 0.06
    return (hum + shimmer) * env * 0.22


def synth_xray_shimmer(dur=1.4):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.sin(np.pi * (t / dur)) ** 1.1
    # Rising futuristic glass/blueprint sweep
    freq = 440 + 440 * (t / dur)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    sig = (np.sin(phase) * 0.35 + np.sin(phase * 1.5) * 0.18) * env
    return sig * 0.25


def synth_whip_whoosh(dur=0.45):
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    rng = np.random.default_rng(777)
    noise = rng.normal(0, 1, n)
    smooth = np.convolve(noise, np.ones(18) / 18.0, mode="same")
    low = np.convolve(noise, np.ones(120) / 120.0, mode="same")
    band = (smooth - low) * 3.0
    env = np.sin(np.pi * (t / dur)) ** 1.6
    # Subtle pitch drop sweep
    sweep_f = 520 - 340 * (t / dur)
    sweep = np.sin(2 * np.pi * np.cumsum(sweep_f) / SR) * 0.28
    return (band * 0.6 + sweep) * env * 0.72


def synth_subtle_bgm(duration: float):
    """Warm, ultra-clean lo-fi explainer plucks + soft pad bed (low level under voiceover)."""
    n = int(round(duration * SR))
    t = np.linspace(0, duration, n, endpoint=False)
    bed = np.zeros(n, dtype=np.float64)

    # Gentle Cmaj7 -> Am7 -> Fmaj7 -> G6 progression (100 BPM -> 0.6s per beat)
    chords = [
        [261.63, 329.63, 392.00, 493.88],  # Cmaj7
        [220.00, 261.63, 329.63, 392.00],  # Am7
        [174.61, 220.00, 261.63, 329.63],  # Fmaj7
        [196.00, 246.94, 293.66, 329.63],  # G6
    ]
    step = 0.60  # 100 BPM quarter notes
    num_steps = int(duration / step) + 1
    for i in range(num_steps):
        t0 = i * step
        chord = chords[(i // 4) % len(chords)]
        note_f = chord[i % len(chord)]
        idx0 = int(round(t0 * SR))
        note_dur = 0.55
        ln = min(int(note_dur * SR), n - idx0)
        if ln <= 0:
            continue
        lt = np.linspace(0, ln / SR, ln, endpoint=False)
        env = np.minimum(1.0, lt / 0.012) * np.exp(-lt * 5.2)
        # Warm marimba/Rhodes-like tone
        tone = (
            np.sin(2 * np.pi * note_f * lt) * 0.75
            + np.sin(2 * np.pi * note_f * 2.0 * lt) * 0.18 * np.exp(-lt * 10.0)
        )
        bed[idx0 : idx0 + ln] += tone * env * 0.12

        # Soft bass root on beat 1 of each bar
        if i % 4 == 0:
            bass_dur = 2.2
            bln = min(int(bass_dur * SR), n - idx0)
            bt = np.linspace(0, bln / SR, bln, endpoint=False)
            benv = np.minimum(1.0, bt / 0.04) * np.exp(-bt * 1.4)
            bed[idx0 : idx0 + bln] += np.sin(2 * np.pi * (chord[0] * 0.5) * bt) * benv * 0.14

    # Gentle fade in & fade out
    fade_in = np.minimum(1.0, t / 0.5)
    fade_out = np.minimum(1.0, np.maximum(0.0, (duration - t) / 0.5))
    return bed * fade_in * fade_out


def generate_demo_sfx_wav(duration: float, wav_path: Path):
    n = int(round(duration * SR))
    stereo = np.zeros((n, 2), dtype=np.float64)

    # Subtle BGM bed (very light, keeps voiceover 100% dominant)
    bgm = synth_subtle_bgm(duration)
    stereo[:, 0] += bgm * 0.28
    stereo[:, 1] += bgm * 0.28

    # Act 1 synced SFX events:
    add_mono(stereo, 2.40, synth_button_click(), gain=0.45, pan=0.25)
    add_mono(stereo, 3.15, synth_door_slide(0.85, closing=False), gain=0.38, pan=0.0)
    add_mono(stereo, 6.80, synth_door_slide(0.75, closing=True), gain=0.42, pan=0.0)
    add_mono(stereo, 7.60, synth_shaft_hum(2.90), gain=0.42, pan=0.0)
    add_mono(stereo, 10.52, synth_elevator_ting(), gain=0.52, pan=0.0)
    add_mono(stereo, 12.55, synth_xray_shimmer(1.55), gain=0.40, pan=0.0)
    add_mono(stereo, 12.80, synth_shaft_hum(2.80), gain=0.35, pan=0.0)
    add_mono(stereo, 15.32, synth_whip_whoosh(0.46), gain=0.55, pan=0.15)

    # Soft limiter & 16-bit PCM export
    stereo = np.tanh(stereo * 0.95)
    pcm = (np.clip(stereo, -1.0, 1.0) * 32767.0).astype(np.int16)

    wav_path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(wav_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())
    print(f"[Audio] Generated SFX+BGM WAV: {wav_path} ({duration:.2f}s)")


def mix_audio_and_mux(duration: float, fps: int, skip_mux: bool = False):
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    sfx_wav = OUTPUT_DIR / "demo_sfx_bgm.wav"
    mixed_m4a = OUTPUT_DIR / "demo_audio_15s.m4a"
    out_mp4 = OUTPUT_DIR / "demo_15s.mp4"
    frames_pattern = OUTPUT_DIR / "frames_demo" / "frame_%04d.png"

    generate_demo_sfx_wav(duration, sfx_wav)

    # Mix voiceover_full.mp3 (0..duration) + SFX/BGM cleanly with loud crisp voiceover
    fade_start = max(0.0, duration - 0.12)
    filter_complex = (
        f"[0:a]atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,"
        f"aformat=sample_rates=44100:channel_layouts=stereo,"
        f"volume=1.18,afade=t=out:st={fade_start:.3f}:d=0.12[vo];"
        f"[1:a]atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,volume=0.85[sfx];"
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
    print(f"[Audio] Mixed Babak 1 audio ready: {mixed_m4a}")

    if skip_mux:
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
    print(f"[Video] Exported deterministic MP4: {out_mp4}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--duration", type=float, default=15.8)
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--audio-only", action="store_true")
    args = parser.parse_args()
    mix_audio_and_mux(args.duration, args.fps, skip_mux=args.audio_only)
