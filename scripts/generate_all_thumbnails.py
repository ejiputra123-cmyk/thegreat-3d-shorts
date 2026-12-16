import functools
import http.server
import os
import socketserver
import threading
from pathlib import Path
from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

WORKSPACE = Path(__file__).resolve().parent.parent
THUMB_DIR = WORKSPACE / "output" / "thumbnails"

# Unified High-CTR 9:16 Cover Spec for ALL 7 Final Videos!
THUMBNAIL_SPECS = [
    {
        "out": "thumb_01_cara_kerja_lift.png",
        "page": "index.html?capture=1",
        "ready_expr": "() => typeof window.setSceneTime === 'function'",
        "time": 59.60,
        "badge": "RAHASIA MEKANIK",
        "badge_bg": "#f59e0b",
        "badge_fg": "#141008",
        "line1": "GIMANA CARA",
        "line2": "LIFT BEKERJA?",
        "line2_color": "#ffe047",
        "sub": "KENAPA GAK JATUH WALAU KABEL PUTUS?",
        "title_bottom_px": 165,
        "wm_top_px": 36,
    },
    {
        "out": "thumb_02_keyboard_qwerty.png",
        "page": "qwerty.html?capture=1",
        "ready_expr": "() => typeof window.setSceneTime === 'function'",
        "time": 0.00,
        "badge": "MISTERI 150 TAHUN",
        "badge_bg": "#22d3ee",
        "badge_fg": "#0b1924",
        "line1": "KENAPA KEYBOARD",
        "line2": "QWERTY?",
        "line2_color": "#ffe047",
        "sub": "KENAPA BUKAN A-B-C-D-E?!",
        "title_bottom_px": 170,
    },
    {
        "out": "thumb_03_kotoran_wombat_kotak.png",
        "page": "wombat.html?capture=1",
        "ready_expr": "() => window.__SCENE_READY__ === true",
        "time": 17.50,
        "badge": "FAKTA UNIK ALAM",
        "badge_bg": "#fb923c",
        "badge_fg": "#1c0e04",
        "line1": "KENAPA KOTORAN",
        "line2": "WOMBAT KOTAK?",
        "line2_color": "#ffe047",
        "sub": "CETAKAN ALAMI DI DALAM USUS!",
        "title_bottom_px": 165,
    },
    {
        "out": "thumb_04_langit_biru.png",
        "page": "langit_biru.html?capture=1",
        "ready_expr": "() => window.__SCENE_READY__ === true",
        "time": 23.20,
        "badge": "SAINS SEHARI-HARI",
        "badge_bg": "#38bdf8",
        "badge_fg": "#081c2c",
        "line1": "KENAPA LANGIT",
        "line2": "WARNANYA BIRU?",
        "line2_color": "#60e6ff",
        "sub": "PADAHAL CAHAYA MATAHARI ITU PUTIH!",
        "title_bottom_px": 170,
    },
    {
        "out": "thumb_05_cabai_pedas.png",
        "page": "cabai.html?capture=1",
        "ready_expr": "() => window.__SCENE_READY__ === true",
        "time": 5.80,
        "badge": "FAKTA MENGEJUTKAN",
        "badge_bg": "#ef4444",
        "badge_fg": "#ffffff",
        "line1": "PEDAS CABAI",
        "line2": "BUKAN RASA?!",
        "line2_color": "#ffe047",
        "sub": "OTAKMU CUMA SEDANG DITIPU!",
        "title_bottom_px": 165,
    },
    {
        "out": "thumb_06_ban_hitam.png",
        "page": "ban_hitam.html?capture=1",
        "ready_expr": "() => window.__BAN_READY === true",
        "time": 0.00,
        "badge": "MISTERI OTOMOTIF",
        "badge_bg": "#facc15",
        "badge_fg": "#141418",
        "line1": "KENAPA SEMUA BAN",
        "line2": "WARNA HITAM?",
        "line2_color": "#ffe047",
        "sub": "DULU BAN MOBIL WARNANYA PUTIH!",
        "title_bottom_px": 165,
    },
    {
        "out": "thumb_07_madu_3000_tahun.png",
        "page": "madu.html?capture=1",
        "ready_expr": "() => window.__MADU_READY === true",
        "time": 7.00,
        "badge": "MISTERI 3.000 TAHUN",
        "badge_bg": "#f59e0b",
        "badge_fg": "#1a0e02",
        "line1": "KENAPA MADU ASLI",
        "line2": "GAK BISA BASI?",
        "line2_color": "#ffe047",
        "sub": "MASIH LAYAK DIMAKAN DARI MAKAM FIRAUN!",
        "title_bottom_px": 165,
    },
]

OVERLAY_INJECT_JS = """
(spec) => {
  const stage = document.getElementById('stage');
  if (!stage) return;

  // Hide mid-sentence burned-in video subtitles cleanly
  const subLayer = document.getElementById('subtitle-layer');
  if (subLayer) subLayer.style.display = 'none';

  // Gentle thumbnail color pop on the 3D WebGL canvas
  const canvasWrap = document.getElementById('canvas-wrap');
  if (canvasWrap) {
    canvasWrap.style.filter = 'contrast(1.06) saturate(1.12)';
  }

  // Ensure consistent top-left "TheGreat" watermark exists on ALL 7 covers (even Ep 1 & Ep 2)
  const wmTop = spec.wm_top_px || 110;
  let wm = document.getElementById('watermark-layer');
  if (!wm) {
    wm = document.createElement('div');
    wm.id = 'watermark-layer';
    wm.style.cssText = `position:absolute;left:54px;top:${wmTop}px;z-index:35;pointer-events:none;opacity:0.65;user-select:none;`;
    wm.innerHTML = `<span style="font-family:'Montserrat','Inter','Segoe UI',Arial,sans-serif;font-weight:800;font-size:36px;line-height:1;letter-spacing:0.6px;color:#fff;-webkit-text-stroke:5px #000;paint-order:stroke fill;text-shadow:0 3px 8px rgba(0,0,0,0.55);">TheGreat</span>`;
    stage.appendChild(wm);
  } else {
    wm.style.top = `${wmTop}px`;
  }

  // Remove any previous injected thumbnail overlay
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
    padding: 0 56px ${spec.title_bottom_px}px 56px;
    background: linear-gradient(
      to top,
      rgba(8, 11, 18, 0.94) 0%,
      rgba(8, 11, 18, 0.78) 26%,
      rgba(8, 11, 18, 0.30) 44%,
      rgba(8, 11, 18, 0.00) 58%
    );
  `;

  overlay.innerHTML = `
    <div style="
      display: inline-block;
      background: ${spec.badge_bg};
      color: ${spec.badge_fg};
      font-family: 'Montserrat', 'Arial Black', 'Segoe UI', sans-serif;
      font-weight: 900;
      font-size: 32px;
      letter-spacing: 2.2px;
      padding: 12px 30px;
      border-radius: 999px;
      border: 5px solid #0b0e14;
      box-shadow: 0 7px 0 #0b0e14, 0 14px 26px rgba(0,0,0,0.55);
      margin-bottom: 24px;
      text-transform: uppercase;
    ">${spec.badge}</div>

    <div style="
      font-family: 'Arial Black', 'Segoe UI Black', 'Impact', 'Montserrat', sans-serif;
      font-weight: 900;
      font-size: 74px;
      line-height: 1.04;
      letter-spacing: 0.4px;
      text-align: center;
      text-transform: uppercase;
      white-space: nowrap;
      color: #ffffff;
      -webkit-text-stroke: 20px #090b10;
      paint-order: stroke fill;
      text-shadow: 0 8px 0 #090b10, 0 16px 30px rgba(0,0,0,0.72);
      margin-bottom: 8px;
    ">${spec.line1}</div>

    <div style="
      font-family: 'Arial Black', 'Segoe UI Black', 'Impact', 'Montserrat', sans-serif;
      font-weight: 900;
      font-size: 86px;
      line-height: 1.02;
      letter-spacing: 0.4px;
      text-align: center;
      text-transform: uppercase;
      white-space: nowrap;
      color: ${spec.line2_color};
      -webkit-text-stroke: 22px #090b10;
      paint-order: stroke fill;
      text-shadow: 0 9px 0 #090b10, 0 18px 34px rgba(0,0,0,0.78);
      margin-bottom: 24px;
    ">${spec.line2}</div>

    <div style="
      font-family: 'Montserrat', 'Segoe UI', 'Arial', sans-serif;
      font-weight: 800;
      font-size: 36px;
      line-height: 1.18;
      letter-spacing: 0.8px;
      text-align: center;
      text-transform: uppercase;
      color: #f8fafc;
      -webkit-text-stroke: 9px #090b10;
      paint-order: stroke fill;
      text-shadow: 0 4px 0 #090b10, 0 8px 18px rgba(0,0,0,0.65);
      max-width: 920px;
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


def make_showcase_sheet(paths_with_labels, out_path: Path):
    cols = 4
    rows = (len(paths_with_labels) + cols - 1) // cols
    cell_w, cell_h = 378, 672
    header_h = 38
    pad = 16
    sheet_w = cols * cell_w + (cols + 1) * pad
    sheet_h = rows * (cell_h + header_h) + (rows + 1) * pad
    sheet = Image.new("RGB", (sheet_w, sheet_h), (16, 20, 26))
    draw = ImageDraw.Draw(sheet)

    for idx, (img_path, label) in enumerate(paths_with_labels):
        r = idx // cols
        c = idx % cols
        x = pad + c * (cell_w + pad)
        y = pad + r * (cell_h + header_h + pad)
        draw.rectangle([x, y, x + cell_w, y + header_h], fill=(30, 40, 56))
        draw.text((x + 12, y + 11), label, fill=(255, 224, 85))
        with Image.open(img_path) as im:
            resized = im.convert("RGB").resize((cell_w, cell_h), Image.Resampling.LANCZOS)
            sheet.paste(resized, (x, y + header_h))
        draw.rectangle([x, y, x + cell_w, y + header_h + cell_h], outline=(78, 92, 114), width=2)

    sheet.save(out_path, optimize=True)


def run():
    THUMB_DIR.mkdir(parents=True, exist_ok=True)
    httpd, port = start_local_server(WORKSPACE)
    exe = find_chrome_executable()
    results = []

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

            for idx, spec in enumerate(THUMBNAIL_SPECS, 1):
                url = f"http://127.0.0.1:{port}/{spec['page']}"
                print(f"[{idx}/7] Rendering {spec['out']} from {spec['page']} @ t={spec['time']:.2f}s...", flush=True)
                page.goto(url, wait_until="domcontentloaded", timeout=30000)
                page.wait_for_function(spec["ready_expr"], timeout=30000)
                page.evaluate("(t) => window.setSceneTime(t)", spec["time"])
                page.evaluate(OVERLAY_INJECT_JS, spec)
                page.wait_for_timeout(120)

                out_png = THUMB_DIR / spec["out"]
                page.locator("#stage").screenshot(path=str(out_png), type="png")
                results.append((out_png, f"#{idx} {spec['line1']} {spec['line2']}"))
                print(f"      -> Saved {out_png} ({os.path.getsize(out_png) // 1024} KB)", flush=True)

            browser.close()
    finally:
        httpd.shutdown()

    showcase = THUMB_DIR / "all_7_thumbnails_showcase.png"
    make_showcase_sheet(results, showcase)
    print(f"[Done] Showcase sheet saved: {showcase}", flush=True)


if __name__ == "__main__":
    run()
