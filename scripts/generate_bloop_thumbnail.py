import functools
import http.server
import os
import socketserver
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

WORKSPACE = Path(__file__).resolve().parent.parent
THUMB_DIR = WORKSPACE / "output" / "thumbnails"

OVERLAY_INJECT_JS = """
(spec) => {
  const stage = document.getElementById('stage');
  if (!stage) return;

  const subLayer = document.getElementById('subtitle-layer');
  if (subLayer) subLayer.style.display = 'none';

  const canvasWrap = document.getElementById('canvas-wrap');
  if (canvasWrap) {
    canvasWrap.style.filter = 'contrast(1.07) saturate(1.14)';
  }

  const old = document.getElementById('thumb-cover-overlay');
  if (old) old.remove();

  const overlay = document.createElement('div');
  overlay.id = 'thumb-cover-overlay';
  overlay.style.cssText = `
    position: absolute;
    inset: 0;
    z-index: 30;
    pointer-events: none;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
    padding: 0 54px ${spec.title_bottom_px}px 54px;
    background: linear-gradient(
      to bottom,
      rgba(6, 12, 24, 0.14) 0%,
      rgba(6, 12, 24, 0.00) 24%,
      rgba(6, 12, 24, 0.00) 56%,
      rgba(6, 12, 24, 0.82) 84%,
      rgba(6, 12, 24, 0.94) 100%
    );
  `;

  overlay.innerHTML = `
    <div style="
      background: ${spec.badge_bg};
      color: ${spec.badge_fg};
      font-family: 'Montserrat', 'Arial Black', sans-serif;
      font-weight: 900;
      font-size: 34px;
      letter-spacing: 2.2px;
      padding: 10px 30px;
      border-radius: 999px;
      border: 5px solid #090d14;
      box-shadow: 0 8px 20px rgba(0,0,0,0.55);
      margin-bottom: 18px;
      text-transform: uppercase;
    ">${spec.badge}</div>
    <div style="
      font-family: 'Arial Black', 'Impact', 'Montserrat', sans-serif;
      font-weight: 900;
      font-size: 94px;
      line-height: 1.02;
      text-align: center;
      color: #ffffff;
      -webkit-text-stroke: 18px #080c12;
      paint-order: stroke fill;
      text-shadow: 0 8px 0 #080c12, 0 16px 32px rgba(0,0,0,0.75);
      letter-spacing: 1px;
    ">${spec.line1}</div>
    <div style="
      font-family: 'Arial Black', 'Impact', 'Montserrat', sans-serif;
      font-weight: 900;
      font-size: 104px;
      line-height: 1.04;
      text-align: center;
      color: ${spec.line2_color};
      -webkit-text-stroke: 19px #080c12;
      paint-order: stroke fill;
      text-shadow: 0 8px 0 #080c12, 0 16px 32px rgba(0,0,0,0.75);
      letter-spacing: 1px;
      margin-bottom: 16px;
    ">${spec.line2}</div>
    <div style="
      font-family: 'Montserrat', 'Segoe UI', sans-serif;
      font-weight: 800;
      font-size: 33px;
      line-height: 1.2;
      text-align: center;
      color: #e0f2fe;
      background: rgba(10, 22, 38, 0.78);
      border: 3px solid rgba(56, 189, 248, 0.55);
      padding: 10px 26px;
      border-radius: 14px;
      letter-spacing: 0.8px;
    ">${spec.sub}</div>
  `;

  stage.appendChild(overlay);
}
"""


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


def main():
    THUMB_DIR.mkdir(parents=True, exist_ok=True)
    httpd, port = start_local_server(WORKSPACE)
    url = f"http://127.0.0.1:{port}/the_bloop.html?capture=1"
    exe = find_chrome_executable()

    spec = {
        "out": "thumb_15_the_bloop.png",
        "time": 17.85,  # Peak dramatic NOAA CRT Bloop spike + panicked scientist grabbing headphones!
        "badge": "MISTERI LAUT DALAM",
        "badge_bg": "#22d3ee",
        "badge_fg": "#071826",
        "line1": "SUARA MISTERIUS",
        "line2": "'THE BLOOP'!",
        "line2_color": "#ffe047",
        "sub": "MONSTER LAUT ATAU GEMPA ES RAKSASA?",
        "title_bottom_px": 170,
    }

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

            browser = p.chromium.launch(**launch_kwargs)
            context = browser.new_context(viewport={"width": 1080, "height": 1920}, device_scale_factor=1)
            page = context.new_page()
            page.goto(url, wait_until="domcontentloaded", timeout=30000)
            page.wait_for_function("() => window.__BLOOP_READY === true", timeout=30000)

            page.evaluate("(t) => window.setSceneTime(t)", spec["time"])
            page.evaluate(OVERLAY_INJECT_JS, spec)

            out_path = THUMB_DIR / spec["out"]
            page.locator("#stage").screenshot(path=str(out_path), type="png")
            print(f"[Thumbnail] Saved: {out_path}", flush=True)
            browser.close()
    finally:
        httpd.shutdown()


if __name__ == "__main__":
    main()
