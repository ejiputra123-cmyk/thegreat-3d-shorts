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

# High-CTR 9:16 Cover Spec ONLY for Ep 12, 13, 14 (Ep 15 visual style)
# Never overwrites existing Ep 1-11 or Ep 15 thumbnails!
EP12_14_THUMBNAIL_SPECS = [
    {
        "ep": 12,
        "out": "thumb_12_uang_kertas.png",
        "page": "uang_kertas.html?capture=1",
        "ready_expr": "() => window.__UANG_READY === true",
        "time": 8.60,  # Act 1 peak: laundry room holding soggy receipt pulp vs crisp intact Rupiah note
        "badge": "FAKTA SEHARI-HARI",
        "badge_bg": "#34d399",
        "badge_fg": "#052e16",
        "line1": "UANG KERTAS",
        "line1_size": 92,
        "line2": "BUKAN KERTAS?!",
        "line2_size": 90,
        "line2_color": "#ffe047",
        "sub": "TERNYATA KAIN KAPAS BERTEKNOLOGI TINGGI!",
        "sub_size": 30,
        "sub_border": "rgba(52, 211, 153, 0.72)",
        "sub_fg": "#ecfdf5",
        "title_bottom_px": 150,
    },
    {
        "ep": 13,
        "out": "thumb_13_setir_kiri.png",
        "page": "setir_kiri.html?capture=1",
        "ready_expr": "() => window.__SETIR_READY === true",
        "time": 23.65,  # Act 2 peak: two mounted knights passing on cobblestone road raising right-hand swords + peak glint
        "badge": "FAKTA SEJARAH",
        "badge_bg": "#f59e0b",
        "badge_fg": "#1c0e02",
        "line1": "KENAPA INDONESIA",
        "line1_size": 82,
        "line2": "SETIR DI KIRI?",
        "line2_size": 96,
        "line2_color": "#ffe047",
        "sub": "TERNYATA BERAWAL DARI KESATRIA BERKUDA!",
        "sub_size": 30,
        "sub_border": "rgba(245, 158, 11, 0.72)",
        "sub_fg": "#fffbeb",
        "title_bottom_px": 150,
    },
    {
        "ep": 14,
        "out": "thumb_14_cegukan.png",
        "page": "cegukan.html?capture=1",
        "ready_expr": "() => window.__CEGUKAN_READY === true",
        "time": 4.22,  # Act 1 peak: shocked cafe jolt with 3D comic HIK! shockwave + food & fizzy soda clearly visible
        "badge": "RAHASIA TUBUH",
        "badge_bg": "#fb7185",
        "badge_fg": "#2a060e",
        "line1": "KENAPA KITA",
        "line1_size": 94,
        "line2": "SERING CEGUKAN?",
        "line2_size": 88,
        "line2_color": "#ffe047",
        "sub": "PENYEBAB & CARA ILMIAH MENGHENTIKANNYA!",
        "sub_size": 30,
        "sub_border": "rgba(251, 113, 133, 0.72)",
        "sub_fg": "#fff1f2",
        "title_bottom_px": 150,
    },
]

ALL_15_SHOWCASE_ENTRIES = [
    ("thumb_01_cara_kerja_lift.png", "#1 GIMANA CARA LIFT BEKERJA?"),
    ("thumb_02_keyboard_qwerty.png", "#2 KENAPA KEYBOARD QWERTY?"),
    ("thumb_03_kotoran_wombat_kotak.png", "#3 KENAPA KOTORAN WOMBAT KOTAK?"),
    ("thumb_04_langit_biru.png", "#4 KENAPA LANGIT WARNANYA BIRU?"),
    ("thumb_05_cabai_pedas.png", "#5 PEDAS CABAI BUKAN RASA?!"),
    ("thumb_06_ban_hitam.png", "#6 KENAPA SEMUA BAN WARNA HITAM?"),
    ("thumb_07_madu_3000_tahun.png", "#7 KENAPA MADU ASLI GAK BISA BASI?"),
    ("thumb_08_jari_keriput.png", "#8 KENAPA JARI JADI KERIPUT?"),
    ("thumb_09_air_laut_asin.png", "#9 KENAPA AIR LAUT RASANYA ASIN?"),
    ("thumb_10_planet_venus.png", "#10 1 HARI DI VENUS > 1 TAHUN?!"),
    ("thumb_11_kucing_mendarat.png", "#11 KENAPA KUCING MENDARAT KAKI?"),
    ("thumb_12_uang_kertas.png", "#12 UANG KERTAS BUKAN KERTAS?!"),
    ("thumb_13_setir_kiri.png", "#13 KENAPA INDONESIA SETIR DI KIRI?"),
    ("thumb_14_cegukan.png", "#14 KENAPA KITA SERING CEGUKAN?"),
    ("thumb_15_the_bloop.png", "#15 SUARA MISTERIUS 'THE BLOOP'!"),
]

OVERLAY_INJECT_JS = """
(spec) => {
  const stage = document.getElementById('stage');
  if (!stage) return null;

  // 1. Hide burned-in video subtitles cleanly (zero double text)
  const subLayer = document.getElementById('subtitle-layer');
  if (subLayer) subLayer.style.display = 'none';

  // 2. Soft color pop on the 3D WebGL canvas (matching Ep 15)
  const canvasWrap = document.getElementById('canvas-wrap');
  if (canvasWrap) {
    canvasWrap.style.filter = 'contrast(1.07) saturate(1.14)';
  }

  // 3. Ensure consistent, crisp top-left "TheGreat" watermark at (x=54px, y=110px)
  let wm = document.getElementById('watermark-layer');
  if (!wm) {
    wm = document.createElement('div');
    wm.id = 'watermark-layer';
    wm.innerHTML = '<span id="watermark-text">TheGreat</span>';
    stage.appendChild(wm);
  }
  wm.style.position = 'absolute';
  wm.style.left = '54px';
  wm.style.top = '110px';
  wm.style.zIndex = '35';
  wm.style.pointerEvents = 'none';
  wm.style.opacity = '0.72';
  wm.style.userSelect = 'none';
  const wmText = wm.querySelector('span');
  if (wmText) {
    wmText.style.cssText = `
      font-family: 'Montserrat', 'Inter', 'Segoe UI', Arial, sans-serif;
      font-weight: 800;
      font-size: 36px;
      line-height: 1;
      letter-spacing: 0.6px;
      color: #ffffff;
      -webkit-text-stroke: 5px #000000;
      paint-order: stroke fill;
      text-shadow: 0 3px 8px rgba(0, 0, 0, 0.55);
    `;
  }

  // 4. Inject Ep 15 style overlay (punchy title + accent-bordered dark sub-tagline box)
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
    <div id="thumb-badge" style="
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
      white-space: nowrap;
    ">${spec.badge}</div>
    <div id="thumb-line1" style="
      font-family: 'Arial Black', 'Impact', 'Montserrat', sans-serif;
      font-weight: 900;
      font-size: ${spec.line1_size}px;
      line-height: 1.02;
      text-align: center;
      white-space: nowrap;
      color: #ffffff;
      -webkit-text-stroke: 18px #080c12;
      paint-order: stroke fill;
      text-shadow: 0 8px 0 #080c12, 0 16px 32px rgba(0,0,0,0.75);
      letter-spacing: 0.5px;
      margin-bottom: 4px;
    ">${spec.line1}</div>
    <div id="thumb-line2" style="
      font-family: 'Arial Black', 'Impact', 'Montserrat', sans-serif;
      font-weight: 900;
      font-size: ${spec.line2_size}px;
      line-height: 1.04;
      text-align: center;
      white-space: nowrap;
      color: ${spec.line2_color};
      -webkit-text-stroke: 19px #080c12;
      paint-order: stroke fill;
      text-shadow: 0 8px 0 #080c12, 0 16px 32px rgba(0,0,0,0.75);
      letter-spacing: 0.5px;
      margin-bottom: 18px;
    ">${spec.line2}</div>
    <div id="thumb-sub" style="
      font-family: 'Montserrat', 'Segoe UI', sans-serif;
      font-weight: 800;
      font-size: ${spec.sub_size}px;
      line-height: 1.2;
      text-align: center;
      color: ${spec.sub_fg};
      background: rgba(10, 22, 38, 0.80);
      border: 3px solid ${spec.sub_border};
      padding: 10px 24px;
      border-radius: 14px;
      letter-spacing: 0.7px;
      max-width: 972px;
      box-sizing: border-box;
    ">${spec.sub}</div>
  `;

  stage.appendChild(overlay);

  // Measure bounding boxes relative to #stage for automated layout QA
  const sr = stage.getBoundingClientRect();
  const measure = (id) => {
    const el = document.getElementById(id);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return {
      left: Math.round(r.left - sr.left),
      right: Math.round(r.right - sr.left),
      top: Math.round(r.top - sr.top),
      bottom: Math.round(r.bottom - sr.top),
      width: Math.round(r.width),
      height: Math.round(r.height),
    };
  };

  return {
    badge: measure('thumb-badge'),
    line1: measure('thumb-line1'),
    line2: measure('thumb-line2'),
    sub: measure('thumb-sub'),
    watermark: measure('watermark-layer'),
  };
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
    console_errors = []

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
            page.on(
                "console",
                lambda msg: console_errors.append(msg.text) if msg.type == "error" else None,
            )

            for idx, spec in enumerate(EP12_14_THUMBNAIL_SPECS, 1):
                url = f"http://127.0.0.1:{port}/{spec['page']}"
                print(
                    f"[{idx}/3] Rendering {spec['out']} from {spec['page']} @ t={spec['time']:.2f}s...",
                    flush=True,
                )
                page.goto(url, wait_until="domcontentloaded", timeout=30000)
                page.wait_for_function(spec["ready_expr"], timeout=30000)
                page.evaluate("(t) => window.setSceneTime(t)", spec["time"])
                metrics = page.evaluate(OVERLAY_INJECT_JS, spec)
                page.wait_for_timeout(120)

                out_png = THUMB_DIR / spec["out"]
                page.locator("#stage").screenshot(path=str(out_png), type="png")
                new_results.append((out_png, f"#{spec['ep']} {spec['line1']} {spec['line2']}"))

                print(f"      -> Saved {out_png} ({os.path.getsize(out_png) // 1024} KB)", flush=True)
                if metrics:
                    for key in ("watermark", "badge", "line1", "line2", "sub"):
                        m = metrics.get(key)
                        if m:
                            margin_l = m["left"]
                            margin_r = 1080 - m["right"]
                            flag = " [WARN <54px]" if key != "watermark" and (margin_l < 54 or margin_r < 54) else ""
                            print(
                                f"         {key:9s}: x=[{m['left']}..{m['right']}] (L={margin_l}px R={margin_r}px), "
                                f"y=[{m['top']}..{m['bottom']}], size={m['width']}x{m['height']}{flag}",
                                flush=True,
                            )

            browser.close()
    finally:
        httpd.shutdown()

    new_showcase = THUMB_DIR / "new_3_thumbnails_showcase.png"
    make_showcase_sheet(new_results, new_showcase, cols=3)
    print(f"[Done] New 3 showcase saved: {new_showcase}", flush=True)

    all_entries = [
        (THUMB_DIR / fn, lbl)
        for (fn, lbl) in ALL_15_SHOWCASE_ENTRIES
        if (THUMB_DIR / fn).exists()
    ]
    all_showcase = THUMB_DIR / "all_15_thumbnails_showcase.png"
    make_showcase_sheet(all_entries, all_showcase, cols=5)
    print(f"[Done] Combined {len(all_entries)} showcase saved: {all_showcase}", flush=True)

    print(f"[QA] Page errors: {len(page_errors)}, Console errors: {len(console_errors)}", flush=True)
    for err in page_errors:
        print("  [pageerror]", err, flush=True)
    for err in console_errors:
        print("  [console.error]", err, flush=True)


if __name__ == "__main__":
    run()
