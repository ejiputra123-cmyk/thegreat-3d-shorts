import argparse
import subprocess
from pathlib import Path
import imageio_ffmpeg


def mux_episode(
    frames_dir: Path,
    voiceover: Path,
    out_mp4: Path,
    duration: float,
    fps: int = 30,
    sfx_wav: Path | None = None,
    vo_gain: float = 1.05,
    sfx_gain: float = 0.75,
    crf: int = 18,
    loudnorm: bool = True,
):
    ff = imageio_ffmpeg.get_ffmpeg_exe()
    out_mp4.parent.mkdir(parents=True, exist_ok=True)
    mixed_m4a = out_mp4.parent.parent / f"{out_mp4.stem}_audio.m4a" if out_mp4.parent.name == "videos" else out_mp4.with_suffix(".m4a")

    loudness_filter = "loudnorm=I=-14:TP=-1.5:LRA=11" if loudnorm else "alimiter=limit=0.95"

    if sfx_wav and sfx_wav.exists():
        filter_complex = (
            f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,apad=whole_dur={duration:.3f},volume={vo_gain:.2f}[vo];"
            f"[1:a]atrim=0:{duration:.3f},asetpts=PTS-STARTPTS,volume={sfx_gain:.2f}[sfx];"
            f"[vo][sfx]amix=inputs=2:duration=longest:dropout_transition=0:normalize=0,{loudness_filter}[out]"
        )
        audio_cmd = [
            ff, "-y",
            "-i", str(voiceover),
            "-i", str(sfx_wav),
            "-filter_complex", filter_complex,
            "-map", "[out]",
            "-c:a", "aac", "-b:a", "192k", "-ar", "44100",
            str(mixed_m4a),
        ]
    else:
        filter_complex = (
            f"[0:a]aformat=sample_rates=44100:channel_layouts=stereo,apad=whole_dur={duration:.3f},"
            f"volume={vo_gain:.2f},{loudness_filter}[out]"
        )
        audio_cmd = [
            ff, "-y",
            "-i", str(voiceover),
            "-filter_complex", filter_complex,
            "-map", "[out]",
            "-c:a", "aac", "-b:a", "192k", "-ar", "44100",
            str(mixed_m4a),
        ]

    subprocess.run(audio_cmd, check=True)
    print(f"[Audio] Normalized (-14 LUFS={loudnorm}) audio ready: {mixed_m4a}", flush=True)

    subprocess.run(
        [
            ff, "-y",
            "-framerate", str(fps),
            "-i", str(frames_dir / "frame_%04d.jpg"),
            "-i", str(mixed_m4a),
            "-t", f"{duration:.3f}",
            "-c:v", "libx264",
            "-preset", "medium",
            "-crf", str(crf),
            "-pix_fmt", "yuv420p",
            "-c:a", "copy",
            "-movflags", "+faststart",
            str(out_mp4),
        ],
        check=True,
    )
    print(f"[Video] Exported Final MP4: {out_mp4}", flush=True)


if __name__ == "__main__":
    p = argparse.ArgumentParser(description="Generic FFmpeg audio normalizer (-14 LUFS) & MP4 muxer")
    p.add_argument("--frames-dir", type=Path, required=True)
    p.add_argument("--voiceover", type=Path, required=True)
    p.add_argument("--sfx-wav", type=Path, default=None)
    p.add_argument("--out-mp4", type=Path, required=True, help="Final MP4 path (recommended: output/videos/<topik>_final.mp4)")
    p.add_argument("--duration", type=float, required=True)
    p.add_argument("--fps", type=int, default=30)
    p.add_argument("--vo-gain", type=float, default=1.05)
    p.add_argument("--sfx-gain", type=float, default=0.75)
    p.add_argument("--crf", type=int, default=18)
    p.add_argument("--no-loudnorm", action="store_true")
    args = p.parse_args()
    mux_episode(
        frames_dir=args.frames_dir,
        voiceover=args.voiceover,
        out_mp4=args.out_mp4,
        duration=args.duration,
        fps=args.fps,
        sfx_wav=args.sfx_wav,
        vo_gain=args.vo_gain,
        sfx_gain=args.sfx_gain,
        crf=args.crf,
        loudnorm=not args.no_loudnorm,
    )
