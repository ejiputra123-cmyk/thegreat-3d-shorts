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

# High-CTR 9:16 Cover Spec ONLY for the 4 videos without thumbnails yet (Ep 8-11)
MISSING_THUMBNAIL_SPECS = [
    {
        "out": "thumb_08_jari_keriput.png",
        "page": "jari_keriput.html?capture=1",
        "ready_expr": "() => window.__JARI_READY === true",
        "time": 4.80,
        "badge": "RAHASIA TUBUH",
        "badge_bg": "#38bdf8",
        "badge_fg": "#081c2c",
        "line1": "KENAPA JARI",
        "line2": "JADI KERIPUT?",
        "line2_color": "#ffe047",
        "sub": "BUKAN MENYERAP AIR, TAPI PERINTAH OTAK!",
        "title_bottom_px": 165,
    },
    {
        "out": "thumb_09_air_laut_asin.png",
        "page": "air_laut.html?capture=1",
        "ready_expr": "() => window.__AIR_READY === true",
        "time": 5.00,
        "badge": "SAINS ALAM",
        "badge_bg": "#06b6d4",
        "badge_fg": "#081c2c",
        "line1": "KENAPA AIR LAUT",
        "line2": "RASANYA ASIN?",
        "line2_color": "#60e6ff",
        "sub": "PADAHAL AIR SUNGAI ITU TAWAR!",
        "title_bottom_px": 165,
    },
    {
        "out": "thumb_10_planet_venus.png",
        "page": "venus.html?capture=1",
        "ready_expr": "() => window.__VENUS_READY === true",
        "time": 11.40,
        "badge": "FAKTA ANEH ANGKASA",
        "badge_bg": "#f59e0b",
        "badge_fg": "#1a0e02",
        "line1": "1 HARI DI VENUS",
        "line2": "&gt; 1 TAHUN?!",
        "line2_label": "> 1 TAHUN?!",
        "line2_color": "#ffe047",
        "sub": "ULANG TAHUN SEBELUM HARI SELESAI!",
        "title_bottom_px": 165,
    },
    {
        "out": "thumb_11_kucing_mendarat.png",
        "page": "kucing.html?capture=1",
        "ready_expr": "() => window.__KUCING_READY === true",
        "time": 44.20,
        "badge": "FISIKA HEWAN",
        "badge_bg": "#fb923c",
        "badge_fg": "#1c0e04",
        "line1": "KENAPA KUCING",
        "line2": "MENDARAT KAKI?",
        "line2_color": "#ffe047",
        "sub": "TRIK PUTARAN NINJA DI UDARA!",
        "title_bottom_px": 165,
    },
]

EXISTING_SHOWCASE_ENTRIES = [
    ("thumb_01_cara_kerja_lift.png", "#1 GIMANA CARA LIFT BEKERJA?"),
    ("thumb_02_keyboard_qwerty.png", "#2 KENAPA KEYBOARD QWERTY?"),
    ("thumb_03_kotoran_wombat_kotak.png", "#3 KENAPA KOTORAN WOMBAT KOTAK?"),
    ("thumb_04_langit_biru.png", "#4 KENAPA LANGIT WARNANYA BIRU?"),
    ("thumb_05_cabai_pedas.png", "#5 PEDAS CABAI BUKAN RASA?!"),
    ("thumb_06_ban_hitam.png", "#6 KENAPA SEMUA BAN WARNA HITAM?"),
    ("thumb_07_madu_3000_tahun.png", "#7 KENAPA MADU ASLI GAK BISA BASI?"),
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

  // Ensure consistent top-left "TheGreat" watermark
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
      font-size: 84px;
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
      font-size: 35px;
      line-height: 1.18;
      letter-spacing: 0.8px;
      text-align: center;
      text-transform: uppercase;
      color: #f8fafc;
      -webkit-text-stroke: 9px #090b10;
      paint-order: stroke fill;
      text-shadow: 0 4px 0 #090b10, 0 8px 18px rgba(0,0,0,0.65);
      max-width: 940px;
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


def make_showcase_sheet(paths_with_labels, out_path: Path, cols=4):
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
    new_results = []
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
            page.on("pageerror", lambda err: page_errors.append(str(err)))

            for idx, spec in enumerate(MISSING_THUMBNAIL_SPECS, 1):
                url = f"http://127.0.0.1:{port}/{spec['page']}"
                print(f"[{idx}/4] Rendering {spec['out']} from {spec['page']} @ t={spec['time']:.2f}s...", flush=True)
                page.goto(url, wait_until="domcontentloaded", timeout=30000)
                page.wait_for_function(spec["ready_expr"], timeout=30000)
                page.evaluate("(t) => window.setSceneTime(t)", spec["time"])
                page.evaluate(OVERLAY_INJECT_JS, spec)
                page.wait_for_timeout(120)

                out_png = THUMB_DIR / spec["out"]
                page.locator("#stage").screenshot(path=str(out_png), type="png")
                l2 = spec.get("line2_label", spec["line2"])
                new_results.append((out_png, f"#{idx + 7} {spec['line1']} {l2}"))
                print(f"      -> Saved {out_png} ({os.path.getsize(out_png) // 1024} KB)", flush=True)

            browser.close()
    finally:
        httpd.shutdown()

    new_showcase = THUMB_DIR / "new_4_thumbnails_showcase.png"
    make_showcase_sheet(new_results, new_showcase, cols=4)
    print(f"[Done] New 4 showcase saved: {new_showcase}", flush=True)

    all_entries = [(THUMB_DIR / fn, lbl) for (fn, lbl) in EXISTING_SHOWCASE_ENTRIES if (THUMB_DIR / fn).exists()] + new_results
    all_showcase = THUMB_DIR / "all_11_thumbnails_showcase.png"
    make_showcase_sheet(all_entries, all_showcase, cols=4)
    print(f"[Done] Combined 11 showcase saved: {all_showcase}", flush=True)
    print(f"[QA] Page errors: {len(page_errors)}", flush=True)
    for err in page_errors:
        print("  ", err, flush=True)


if __name__ == "__main__":
    run()
