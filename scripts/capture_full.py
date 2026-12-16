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


def build_contact_sheet(images_with_labels, out_path: Path, cols=4):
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
    print(f"[QA] Saved full contact sheet: {out_path} ({sheet_w}x{sheet_h})")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=["qa", "frames"], default="qa")
    parser.add_argument("--duration", type=float, default=92.80)
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    exe_path = find_browser_executable()
    print(f"[Playwright] Using browser: {exe_path or 'bundled chromium'}")

    httpd, port = start_local_server(WORKSPACE)
    url = f"http://127.0.0.1:{port}/index.html?capture=1"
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
                    (0.00,  "1A | t=0.0s Thumb Lobby"),
                    (14.50, "1C | t=14.5s X-Ray Cut"),
                    (18.80, "2A | t=18.8s No Piston"),
                    (24.50, "2B | t=24.5s Katrol Utama"),
                    (28.00, "2C | t=28.0s 1 Gold Cable"),
                    (32.50, "2C | t=32.5s 6 Cables+Eng"),
                    (39.00, "3A | t=39.0s Counterweight"),
                    (44.20, "3B | t=44.2s Seesaw Up/Dn"),
                    (48.20, "3B | t=48.2s Balance Info"),
                    (55.00, "3C | t=55.0s Motor Listrik"),
                    (59.60, "4A | t=59.6s Cables Snap!"),
                    (66.00, "4B | t=66.0s Tanpa Listrik"),
                    (71.50, "4B | t=71.5s Brake Clamp!"),
                    (74.20, "4B | t=74.2s Relieved!"),
                    (78.50, "4C | t=78.5s Peredam Kejut"),
                    (83.80, "5A | t=83.8s Sunlit Ting!"),
                    (89.50, "5B | t=89.5s Final Hero"),
                    (92.40, "5B | t=92.4s Closing Hold"),
                ]
                qa_dir = OUTPUT_DIR / "qa_full_frames"
                qa_dir.mkdir(parents=True, exist_ok=True)
                captured = []
                for t_sec, label in keyframes:
                    page.evaluate("(t) => window.setSceneTime(t)", t_sec)
                    page.wait_for_timeout(30)
                    out_file = qa_dir / f"key_{t_sec:05.2f}s.png"
                    stage.screenshot(path=str(out_file))
                    captured.append((out_file, label))
                    print(f"[QA] Captured {out_file.name} ({label})")

                build_contact_sheet(captured, OUTPUT_DIR / "full_contact_sheet.png", cols=6)

            elif args.mode == "frames":
                frames_dir = OUTPUT_DIR / "frames_full"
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
