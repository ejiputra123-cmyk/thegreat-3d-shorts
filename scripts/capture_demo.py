import argparse
import functools
import http.server
import os
import socketserver
import sys
import threading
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
    tile_w = 540
    tile_h = 960
    label_h = 56
    pad = 24
    rows = (len(images_with_labels) + cols - 1) // cols

    sheet_w = pad + cols * (tile_w + pad)
    sheet_h = pad + rows * (tile_h + label_h + pad)
    sheet = Image.new("RGB", (sheet_w, sheet_h), (18, 22, 30))
    draw = ImageDraw.Draw(sheet)

    try:
        font = ImageFont.truetype(r"C:\Windows\Fonts\arialbd.ttf", 28)
    except Exception:
        font = ImageFont.load_default()

    for idx, (img_path, label) in enumerate(images_with_labels):
        r = idx // cols
        c = idx % cols
        x = pad + c * (tile_w + pad)
        y = pad + r * (tile_h + label_h + pad)

        # Label bar
        draw.rectangle([x, y, x + tile_w, y + label_h], fill=(32, 39, 52))
        draw.text((x + 16, y + 12), label, fill=(255, 224, 85), font=font)

        with Image.open(img_path) as im:
            resized = im.convert("RGB").resize((tile_w, tile_h), Image.Resampling.LANCZOS)
            sheet.paste(resized, (x, y + label_h))

        # Crisp border around tile
        draw.rectangle(
            [x, y, x + tile_w, y + label_h + tile_h],
            outline=(70, 82, 104),
            width=3,
        )

    sheet.save(out_path, optimize=True)
    print(f"[QA] Saved contact sheet: {out_path} ({sheet_w}x{sheet_h})")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=["qa", "frames"], default="qa")
    parser.add_argument("--duration", type=float, default=15.8)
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
                    (0.0, "t=0.0s | 1A Frame 0 Thumb"),
                    (2.5, "t=2.5s | 1A Button Contact"),
                    (3.0, "t=3.0s | 1A Glowing Btn"),
                    (6.0, "t=6.0s | 1B Inside Cabin"),
                    (9.0, "t=9.0s | 1B Weightless Float"),
                    (12.0, "t=12.0s | 1B TING! Happy"),
                    (14.5, "t=14.5s | 1C X-Ray Cutaway"),
                    (15.5, "t=15.5s | Whip-Pan Blur"),
                ]
                qa_dir = OUTPUT_DIR / "qa_demo_frames"
                qa_dir.mkdir(parents=True, exist_ok=True)
                captured = []
                for t_sec, label in keyframes:
                    page.evaluate("(t) => window.setSceneTime(t)", t_sec)
                    page.wait_for_timeout(40)
                    out_file = qa_dir / f"key_{t_sec:05.2f}s.png"
                    stage.screenshot(path=str(out_file))
                    captured.append((out_file, label))
                    print(f"[QA] Captured {out_file.name} ({label})")

                build_contact_sheet(captured, OUTPUT_DIR / "demo_contact_sheet.png", cols=4)

            elif args.mode == "frames":
                frames_dir = OUTPUT_DIR / "frames_demo"
                frames_dir.mkdir(parents=True, exist_ok=True)
                total_frames = int(round(args.duration * args.fps))
                print(f"[Render] Capturing {total_frames} deterministic frames at {args.fps}fps...")
                for i in range(total_frames):
                    t_sec = i / args.fps
                    page.evaluate("(t) => window.setSceneTime(t)", t_sec)
                    out_file = frames_dir / f"frame_{i + 1:04d}.png"
                    stage.screenshot(path=str(out_file))
                    if (i + 1) % 60 == 0 or i + 1 == total_frames:
                        print(f"[Render] {i + 1}/{total_frames} frames ({t_sec:.2f}s)")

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
