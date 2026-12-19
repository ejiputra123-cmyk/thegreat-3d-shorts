import argparse
import functools
import http.server
import json
import os
import socketserver
import threading
import time
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

WORKSPACE = Path(__file__).resolve().parent.parent


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_local_server(directory: Path):
    handler = functools.partial(QuietHandler, directory=str(directory))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


def find_chrome_executable():
    candidates = [
        r"C:\Program Files\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
        r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
        r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
    ]
    for path in candidates:
        if os.path.exists(path):
            return path
    return None


def make_contact_sheet(images_with_labels, out_path: Path, cols: int = 5):
    rows = (len(images_with_labels) + cols - 1) // cols
    cell_w, cell_h = 324, 576
    header_h = 34
    pad = 12
    sheet_w = cols * cell_w + (cols + 1) * pad
    sheet_h = rows * (cell_h + header_h) + (rows + 1) * pad
    sheet = Image.new("RGB", (sheet_w, sheet_h), (18, 22, 28))
    draw = ImageDraw.Draw(sheet)

    for idx, (img_path, label) in enumerate(images_with_labels):
        r = idx // cols
        c = idx % cols
        x = pad + c * (cell_w + pad)
        y = pad + r * (cell_h + header_h + pad)
        draw.rectangle([x, y, x + cell_w, y + header_h], fill=(32, 42, 56))
        draw.text((x + 8, y + 9), label, fill=(255, 224, 85))
        with Image.open(img_path) as im:
            resized = im.convert("RGB").resize((cell_w, cell_h), Image.Resampling.LANCZOS)
            sheet.paste(resized, (x, y + header_h))
        draw.rectangle([x, y, x + cell_w, y + header_h + cell_h], outline=(70, 82, 104), width=2)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(out_path, optimize=True)


def run(args):
    html_file = args.html
    ready_flag = args.ready_flag
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    httpd, port = start_local_server(WORKSPACE)
    url = f"http://127.0.0.1:{port}/{html_file}?capture=1"
    exe = find_chrome_executable()
    console_issues = []
    page_errors = []

    try:
        with sync_playwright() as p:
            launch_kwargs = {
                "headless": True,
                "args": [
                    "--use-gl=angle",
                    "--enable-webgl",
                    "--ignore-gpu-blocklist",
                    "--no-sandbox",
                    "--disable-dev-shm-usage",
                ],
            }
            if exe:
                launch_kwargs["executable_path"] = exe
                print(f"[Playwright] Using browser: {exe}", flush=True)

            browser = p.chromium.launch(**launch_kwargs)
            context = browser.new_context(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
            page = context.new_page()

            page.on(
                "console",
                lambda msg: console_issues.append(f"[{msg.type}] {msg.text}")
                if msg.type in ("error", "warning")
                else None,
            )
            page.on("pageerror", lambda err: page_errors.append(str(err)))

            print(f"[Server] Serving workspace at {url}", flush=True)
            page.goto(url, wait_until="domcontentloaded", timeout=30000)
            page.wait_for_function(f"() => window.{ready_flag} === true", timeout=30000)

            stage = page.locator("#stage")

            if args.mode == "qa":
                if args.qa_json:
                    qa_items = json.loads(Path(args.qa_json).read_text(encoding="utf-8"))
                    qa_timestamps = [(float(item[0]), str(item[1])) for item in qa_items]
                else:
                    # Default evenly-spaced 15 keyframes across duration
                    steps = 15
                    qa_timestamps = [
                        (round(i * (args.duration / max(1, steps - 1)), 2), f"F{i:02d} {i * (args.duration / max(1, steps - 1)):.2f}s")
                        for i in range(steps)
                    ]

                captured = []
                for idx, (ts, label) in enumerate(qa_timestamps):
                    page.evaluate("(t) => window.setSceneTime(t)", ts)
                    out_png = out_dir / f"qa_{idx:02d}_{ts:05.2f}s.png"
                    stage.screenshot(path=str(out_png), type="png")
                    captured.append((out_png, label))
                    print(f"[QA] Captured {label} @ {ts:.2f}s", flush=True)

                sheet_path = Path(args.contact_sheet) if args.contact_sheet else out_dir / "contact_sheet.png"
                make_contact_sheet(captured, sheet_path, cols=args.cols)
                print(f"[QA] Contact sheet saved: {sheet_path}", flush=True)
            else:
                total_frames = int(round(args.duration * args.fps))
                print(
                    f"[Render] Capturing {total_frames} deterministic frames at {args.fps}fps ({args.duration:.2f}s)...",
                    flush=True,
                )
                t0 = time.time()
                for f in range(total_frames):
                    ts = f / args.fps
                    page.evaluate("(t) => window.setSceneTime(t)", ts)
                    frame_path = out_dir / f"frame_{f+1:04d}.jpg"
                    stage.screenshot(path=str(frame_path), type="jpeg", quality=args.jpeg_quality)
                    if (f + 1) % 150 == 0 or f == total_frames - 1:
                        elapsed = time.time() - t0
                        rate = (f + 1) / max(elapsed, 0.001)
                        eta = (total_frames - (f + 1)) / max(rate, 0.001)
                        print(
                            f"[Render] {f+1}/{total_frames} ({ts:.2f}s) | {rate:.1f} fps | ETA {eta:.0f}s",
                            flush=True,
                        )

            browser.close()
    finally:
        httpd.shutdown()

    print(f"[QA] Console warnings/errors: {len(console_issues)}", flush=True)
    for item in console_issues[:10]:
        print("  ", item, flush=True)
    print(f"[QA] Page errors: {len(page_errors)}", flush=True)
    for item in page_errors[:10]:
        print("  ", item, flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Generic 9:16 Three.js episode QA & frame capture runner")
    parser.add_argument("--html", required=True, help="HTML entrypoint filename (e.g. the_bloop.html)")
    parser.add_argument("--ready-flag", required=True, help="Window ready flag name (e.g. __BLOOP_READY)")
    parser.add_argument("--mode", choices=["qa", "frames"], default="qa")
    parser.add_argument("--duration", type=float, default=90.0)
    parser.add_argument("--fps", type=int, default=30)
    parser.add_argument("--out-dir", required=True, help="Directory to save QA PNGs or render frames")
    parser.add_argument("--qa-json", help="Optional JSON file of [[timestamp, label], ...] for QA mode")
    parser.add_argument("--contact-sheet", help="Output path for QA contact sheet PNG")
    parser.add_argument("--cols", type=int, default=5)
    parser.add_argument("--jpeg-quality", type=int, default=96)
    run(parser.parse_args())
