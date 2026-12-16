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
QA_DIR = OUTPUT_DIR / "qa_langit_full"
FRAMES_DIR = OUTPUT_DIR / "frames_langit_full"

# 18 Keyframes covering EVERY SINGLE SHOT across all 6 Acts (1A -> 6A)
QA_TIMESTAMPS = [
    (0.00, "1A Frame 0 Hill + Blue Sky"),
    (6.80, "1B Space + White Sun"),
    (11.30, "1C Beach + Curious ?"),
    (14.50, "1C SLAM! BUKAN PANTULAN LAUT"),
    (23.20, "2A Optical Prism Rainbow"),
    (30.20, "2B Red Long vs Blue Short Wave"),
    (36.00, "3A Atmosphere N2 & O2"),
    (41.20, "3B Red Wave Glides Past"),
    (45.20, "3C Pinball DING! N2/O2 Bumpers"),
    (49.10, "3C Pinball Scatter Burst"),
    (53.40, "3D Scattered Blue Sky Dome"),
    (57.20, "4A POP! Neon Purple Sky Twist"),
    (61.50, "4B Sun Meter + Human Eye"),
    (64.90, "4B Needle BIRU -> Snap Blue"),
    (70.00, "5A Horizon ATMOSFER LEBIH TEBAL"),
    (75.20, "5B Blue Scatters -> Orange Sunset"),
    (80.00, "6A Sunset Hill Relaxed Protag"),
    (86.50, "6A Magical Sky Pinball Closing"),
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
    print(f"[QA] Saved Langit Biru FULL contact sheet: {out_path} ({sheet_w}x{sheet_h})")


def run_capture(mode: str, duration: float, fps: int):
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    httpd, port = start_local_server(WORKSPACE)
    url = f"http://127.0.0.1:{port}/langit_biru.html?capture=1"

    console_errors = []
    page_errors = []

    chrome_exe = find_chrome_executable()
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
    if chrome_exe:
        launch_kwargs["executable_path"] = chrome_exe
        print(f"[Playwright] Using browser: {chrome_exe}")

    try:
        with sync_playwright() as p:
            browser = p.chromium.launch(**launch_kwargs)
            page = browser.new_page(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)

            def on_console(msg):
                if msg.type in ("error", "warning") and "DevTools" not in msg.text:
                    if "GPU stall due to ReadPixels" in msg.text:
                        return
                    console_errors.append(f"[{msg.type}] {msg.text}")

            page.on("console", on_console)
            page.on("pageerror", lambda err: page_errors.append(str(err)))

            print(f"[Server] Serving workspace at {url}")
            page.goto(url, wait_until="networkidle", timeout=30000)
            page.wait_for_function("window.__SCENE_READY__ === true", timeout=20000)

            stage_locator = page.locator("#stage")

            if mode == "qa":
                QA_DIR.mkdir(parents=True, exist_ok=True)
                captured = []
                for ts, desc in QA_TIMESTAMPS:
                    page.evaluate("t => window.setSceneTime(t)", ts)
                    out_file = QA_DIR / f"key_{ts:05.2f}s.png"
                    stage_locator.screenshot(path=str(out_file), type="png")
                    captured.append((out_file, f"{ts:05.2f}s | {desc}"))
                    print(f"[QA] Captured {out_file.name}")
                make_contact_sheet(captured, OUTPUT_DIR / "langit_biru_full_contact_sheet.png")
            else:
                FRAMES_DIR.mkdir(parents=True, exist_ok=True)
                total_frames = int(round(duration * fps))
                print(f"[Render] Capturing {total_frames} deterministic frames at {fps}fps ({duration:.2f}s)...")
                t0 = time.time()
                for i in range(total_frames):
                    t_sec = i / float(fps)
                    page.evaluate("t => window.setSceneTime(t)", t_sec)
                    frame_path = FRAMES_DIR / f"frame_{i + 1:04d}.jpg"
                    stage_locator.screenshot(path=str(frame_path), type="jpeg", quality=96)
                    if (i + 1) % 150 == 0 or (i + 1) == total_frames:
                        elapsed = time.time() - t0
                        rate = (i + 1) / max(elapsed, 0.001)
                        eta = (total_frames - (i + 1)) / max(rate, 0.001)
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

    if console_errors or page_errors:
        raise SystemExit(1)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=["qa", "frames"], default="qa")
    parser.add_argument("--duration", type=float, default=88.60)
    parser.add_argument("--fps", type=int, default=30)
    args = parser.parse_args()
    run_capture(args.mode, args.duration, args.fps)
