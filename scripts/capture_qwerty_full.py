import argparse
import functools
import http.server
import os
import socketserver
import sys
import threading
import time
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from playwright.sync_api import sync_playwright

WORKSPACE = Path(__file__).resolve().parent.parent
OUTPUT_DIR = WORKSPACE / "output"
CHROME_PATHS = [
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
]


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def start_local_server(root_dir: Path):
    handler = functools.partial(QuietHandler, directory=str(root_dir))
    httpd = socketserver.TCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


def find_browser_executable():
    for path in CHROME_PATHS:
        if os.path.exists(path):
            return path
    return None


def build_contact_sheet(images_with_labels, out_path: Path, cols=6):
    if not images_with_labels:
        return
    tile_w = 450
    tile_h = 800
    label_h = 52
    pad = 20
    rows = (len(images_with_labels) + cols - 1) // cols

    sheet_w = pad + cols * (tile_w + pad)
    sheet_h = pad + rows * (tile_h + label_h + pad)
    sheet = Image.new("RGB", (sheet_w, sheet_h), (18, 22, 30))
    draw = ImageDraw.Draw(sheet)

    try:
        font = ImageFont.truetype(r"C:\Windows\Fonts\arialbd.ttf", 22)
    except Exception:
        font = ImageFont.load_default()

    for idx, (img_path, label) in enumerate(images_with_labels):
        r = idx // cols
        c = idx % cols
        x = pad + c * (tile_w + pad)
        y = pad + r * (tile_h + label_h + pad)

        draw.rectangle([x, y, x + tile_w, y + label_h], fill=(32, 39, 52))
        draw.text((x + 12, y + 12), label, fill=(255, 224, 85), font=font)

        with Image.open(img_path) as im:
            resized = im.convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)
            sheet.paste(resized, (x, y + label_h))

        draw.rectangle(
            [x, y, x + tile_w, y + label_h + tile_h],
            outline=(70, 82, 104),
            width=3,
        )

    sheet.save(out_path, optimize=True)
    print(f"[QA] Saved QWERTY full contact sheet: {out_path} ({sheet_w}x{sheet_h})")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=["qa", "frames"], default="qa")
    parser.add_argument("--duration", type=float, default=97.00)
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    exe_path = find_browser_executable()
    print(f"[Playwright] Using browser: {exe_path or 'bundled chromium'}")

    httpd, port = start_local_server(WORKSPACE)
    url = f"http://127.0.0.1:{port}/qwerty.html?capture=1"
    print(f"[Server] Serving workspace at {url}")

    console_errors = []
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
            if exe_path:
                launch_kwargs["executable_path"] = exe_path

            browser = p.chromium.launch(**launch_kwargs)
            context = browser.new_context(
                viewport={"width": 1080, "height": 1920},
                device_scale_factor=1,
            )
            page = context.new_page()

            page.on(
                "console",
                lambda msg: console_errors.append(f"[{msg.type}] {msg.text}")
                if msg.type in ("error", "warning") and "DevTools" not in msg.text
                else None,
            )
            page.on("pageerror", lambda exc: page_errors.append(str(exc)))

            page.goto(url, wait_until="networkidle")
            page.wait_for_function("() => window.__SCENE_READY__ === true", timeout=15000)

            stage = page.locator("#stage")

            if args.mode == "qa":
                keyframes = [
                    (0.00,  "1A | t=0.0s Thumb Desk"),
                    (10.50, "1B | t=10.5s ABCDE + ?"),
                    (16.65, "1C | t=16.6s Clock 1870"),
                    (22.00, "2A | t=22.0s Sholes 1870"),
                    (30.50, "2B | t=30.5s Fast ABCDE"),
                    (36.80, "2C | t=36.8s Typebar Hit"),
                    (42.80, "2C | t=42.8s KRAK MACET!"),
                    (44.80, "2C | t=44.8s Panicked!"),
                    (50.50, "3A | t=50.5s AHA! Separate"),
                    (55.60, "3B | t=55.6s Smooth Dance"),
                    (60.50, "3C | t=60.5s Born QWERTY"),
                    (68.20, "4A | t=68.2s X-Ray Chip"),
                    (76.50, "4B | t=76.5s Typing School"),
                    (82.30, "4C | t=82.3s Dvorak Gag!"),
                    (83.60, "4C | t=83.6s Shove Away!"),
                    (86.80, "5A | t=86.8s Happy Thumb"),
                    (92.50, "5B | t=92.5s Ghost Bars!"),
                    (96.40, "5B | t=96.4s Closing Hold"),
                ]
                qa_dir = OUTPUT_DIR / "qa_qwerty_full"
                qa_dir.mkdir(parents=True, exist_ok=True)
                captured = []
                for t_sec, label in keyframes:
                    page.evaluate("(t) => window.setSceneTime(t)", t_sec)
                    page.wait_for_timeout(30)
                    out_file = qa_dir / f"key_{t_sec:05.2f}s.png"
                    stage.screenshot(path=str(out_file))
                    captured.append((out_file, label))
                    print(f"[QA] Captured {out_file.name} ({label})")

                build_contact_sheet(captured, OUTPUT_DIR / "qwerty_full_contact_sheet.png", cols=6)

            elif args.mode == "frames":
                frames_dir = OUTPUT_DIR / "frames_qwerty_full"
                frames_dir.mkdir(parents=True, exist_ok=True)
                total_frames = int(round(args.duration * args.fps))
                print(f"[Render] Capturing {total_frames} deterministic frames at {args.fps}fps ({args.duration:.2f}s)...")
                t_start = time.time()
                for i in range(total_frames):
                    t_sec = i / args.fps
                    page.evaluate("(t) => window.setSceneTime(t)", t_sec)
                    out_file = frames_dir / f"frame_{i + 1:04d}.jpg"
                    stage.screenshot(path=str(out_file), type="jpeg", quality=96)
                    if (i + 1) % 150 == 0 or i + 1 == total_frames:
                        elapsed = time.time() - t_start
                        rate = (i + 1) / max(elapsed, 0.01)
                        eta = (total_frames - (i + 1)) / max(rate, 0.01)
                        print(f"[Render] {i + 1}/{total_frames} ({t_sec:.2f}s) | {rate:.1f} fps | ETA {eta:.0f}s")

            browser.close()
    finally:
        httpd.shutdown()

    print(f"[QA] Console warnings/errors: {len(console_errors)}")
    for e in console_errors:
        print("  ", e)
    print(f"[QA] Page errors: {len(page_errors)}")
    for e in page_errors:
        print("  ", e)

    if page_errors or any(e.startswith("[error]") for e in console_errors):
        sys.exit(1)


if __name__ == "__main__":
    main()
