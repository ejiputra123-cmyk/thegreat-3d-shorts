import argparse
import functools
import http.server
import os
import socketserver
import threading
import time
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

WORKSPACE = Path(__file__).resolve().parent.parent
OUTPUT_DIR = WORKSPACE / "output"
QA_DIR = OUTPUT_DIR / "qa_ban_hitam_full"
FRAMES_DIR = OUTPUT_DIR / "frames_ban_hitam_full"

# 18 Keyframes covering EVERY SINGLE SHOT across all 6 High-Detail 3D Diorama Acts!
QA_TIMESTAMPS = [
    (0.00,  "1A Frame 0 Street Diorama"),
    (9.60,  "1A Low Black Tire Dolly"),
    (13.70, "1B Mud + Red X Slam!"),
    (18.50, "1C 1910 Pure White Tires"),
    (21.40, "2A Rubber Tree GETAH KARET"),
    (26.20, "2B 1910 Car Rocky Road"),
    (32.80, "2B White Tire Cracks + Heat"),
    (35.80, "2B Tire POP! CEPAT RUSAK!"),
    (39.40, "3A Factory KARBON HITAM Pour"),
    (43.50, "3A Black Rubber Dough Mix"),
    (48.20, "3B 1. TAHAN GESEKAN Sparks"),
    (55.40, "4A 2. PENDINGIN ALAMI Dyno"),
    (61.50, "4B 3. PELINDUNG UV Shield"),
    (67.80, "5A Showroom Black Conveyor"),
    (73.20, "5B Neon Pink Tire MAHAL!"),
    (76.40, "5B Buyer Chooses Black Tire"),
    (80.20, "6A Golden Highway Cruise"),
    (85.80, "6B ZIRAH KARBON Finale"),
]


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


def make_contact_sheet(images_with_labels, out_path: Path):
    cols = 6
    rows = (len(images_with_labels) + cols - 1) // cols
    cell_w, cell_h = 324, 576  # Exact 9:16 scaled 30%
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

    sheet.save(out_path, optimize=True)


def run(mode: str, duration: float, fps: int):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    QA_DIR.mkdir(parents=True, exist_ok=True)
    FRAMES_DIR.mkdir(parents=True, exist_ok=True)

    httpd, port = start_local_server(WORKSPACE)
    url = f"http://127.0.0.1:{port}/ban_hitam.html?capture=1"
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

            page.on("console", lambda msg: console_issues.append(f"[{msg.type}] {msg.text}") if msg.type in ("error", "warning") else None)
            page.on("pageerror", lambda err: page_errors.append(str(err)))

            print(f"[Server] Serving workspace at {url}", flush=True)
            page.goto(url, wait_until="domcontentloaded", timeout=30000)
            page.wait_for_function("() => window.__BAN_READY === true", timeout=30000)

            stage = page.locator("#stage")

            if mode == "qa":
                captured = []
                for idx, (ts, label) in enumerate(QA_TIMESTAMPS):
                    page.evaluate("(t) => window.setSceneTime(t)", ts)
                    out_png = QA_DIR / f"qa_{idx:02d}_{ts:05.2f}s.png"
                    stage.screenshot(path=str(out_png), type="png")
                    captured.append((out_png, label))
                    print(f"[QA] Captured {label}", flush=True)

                sheet_path = OUTPUT_DIR / "ban_hitam_full_contact_sheet.png"
                make_contact_sheet(captured, sheet_path)
                print(f"[QA] Contact sheet saved: {sheet_path}", flush=True)
            else:
                total_frames = int(round(duration * fps))
                print(f"[Render] Capturing {total_frames} deterministic frames at {fps}fps ({duration:.2f}s)...", flush=True)
                t0 = time.time()
                for f in range(total_frames):
                    ts = f / fps
                    page.evaluate("(t) => window.setSceneTime(t)", ts)
                    frame_path = FRAMES_DIR / f"frame_{f+1:04d}.jpg"
                    stage.screenshot(path=str(frame_path), type="jpeg", quality=96)
                    if (f + 1) % 150 == 0 or f == total_frames - 1:
                        elapsed = time.time() - t0
                        rate = (f + 1) / max(elapsed, 0.001)
                        eta = (total_frames - (f + 1)) / max(rate, 0.001)
                        print(f"[Render] {f+1}/{total_frames} ({ts:.2f}s) | {rate:.1f} fps | ETA {eta:.0f}s", flush=True)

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
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=["qa", "frames"], default="qa")
    parser.add_argument("--duration", type=float, default=88.70)
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()
    run(args.mode, args.duration, args.fps)
