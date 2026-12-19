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

# Unified Ep 12-15 High-CTR 9:16 Cover Style for Ep 1-11 (using local Montserrat 800/900)
EP1_11_SPECS = [
    {
        "ep": 1,
        "out": "thumb_01_cara_kerja_lift.png",
        "page": "index.html?capture=1",
        "ready_expr": "() => typeof window.setSceneTime === 'function'",
        "time": 59.60,
        "badge": "RAHASIA MEKANIK",
        "badge_bg": "#f59e0b",
        "badge_fg": "#141008",
        "line1": "GIMANA CARA",
        "line1_size": 92,
        "line2": "LIFT BEKERJA?",
        "line2_size": 94,
        "line2_color": "#ffe047",
        "sub": "KENAPA GAK JATUH WALAU KABEL PUTUS?",
        "sub_size": 30,
        "sub_border": "rgba(245, 158, 11, 0.72)",
        "sub_fg": "#fffbeb",
        "title_bottom_px": 150,
    },
    {
        "ep": 2,
        "out": "thumb_02_keyboard_qwerty.png",
        "page": "qwerty.html?capture=1",
        "ready_expr": "() => typeof window.setSceneTime === 'function'",
        "time": 0.00,
        "badge": "MISTERI 150 TAHUN",
        "badge_bg": "#22d3ee",
        "badge_fg": "#0b1924",
        "line1": "KENAPA KEYBOARD",
        "line1_size": 80,
        "line2": "QWERTY?",
        "line2_size": 102,
        "line2_color": "#ffe047",
        "sub": "KENAPA BUKAN A-B-C-D-E?!",
        "sub_size": 32,
        "sub_border": "rgba(34, 211, 238, 0.72)",
        "sub_fg": "#ecfeff",
        "title_bottom_px": 150,
    },
    {
        "ep": 3,
        "out": "thumb_03_kotoran_wombat_kotak.png",
        "page": "wombat.html?capture=1",
        "ready_expr": "() => window.__SCENE_READY__ === true",
        "time": 17.50,
        "badge": "FAKTA UNIK ALAM",
        "badge_bg": "#fb923c",
        "badge_fg": "#1c0e04",
        "line1": "KENAPA KOTORAN",
        "line1_size": 82,
        "line2": "WOMBAT KOTAK?",
        "line2_size": 90,
        "line2_color": "#ffe047",
        "sub": "CETAKAN ALAMI DI DALAM USUS!",
        "sub_size": 31,
        "sub_border": "rgba(251, 146, 60, 0.72)",
        "sub_fg": "#fff7ed",
        "title_bottom_px": 150,
    },
    {
        "ep": 4,
        "out": "thumb_04_langit_biru.png",
        "page": "langit_biru.html?capture=1",
        "ready_expr": "() => window.__SCENE_READY__ === true",
        "time": 23.20,
        "badge": "SAINS SEHARI-HARI",
        "badge_bg": "#38bdf8",
        "badge_fg": "#081c2c",
        "line1": "KENAPA LANGIT",
        "line1_size": 90,
        "line2": "WARNANYA BIRU?",
        "line2_size": 88,
        "line2_color": "#60e6ff",
        "sub": "PADAHAL CAHAYA MATAHARI ITU PUTIH!",
        "sub_size": 30,
        "sub_border": "rgba(56, 189, 248, 0.72)",
        "sub_fg": "#f0f9ff",
        "title_bottom_px": 150,
    },
    {
        "ep": 5,
        "out": "thumb_05_cabai_pedas.png",
        "page": "cabai.html?capture=1",
        "ready_expr": "() => window.__SCENE_READY__ === true",
        "time": 5.80,
        "badge": "FAKTA MENGEJUTKAN",
        "badge_bg": "#ef4444",
        "badge_fg": "#ffffff",
        "line1": "PEDAS CABAI",
        "line1_size": 94,
        "line2": "BUKAN RASA?!",
        "line2_size": 96,
        "line2_color": "#ffe047",
        "sub": "OTAKMU CUMA SEDANG DITIPU!",
        "sub_size": 32,
        "sub_border": "rgba(239, 68, 68, 0.75)",
        "sub_fg": "#fef2f2",
        "title_bottom_px": 150,
    },
    {
        "ep": 6,
        "out": "thumb_06_ban_hitam.png",
        "page": "ban_hitam.html?capture=1",
        "ready_expr": "() => window.__BAN_READY === true",
        "time": 0.00,
        "badge": "MISTERI OTOMOTIF",
        "badge_bg": "#facc15",
        "badge_fg": "#141418",
        "line1": "KENAPA SEMUA BAN",
        "line1_size": 78,
        "line2": "WARNA HITAM?",
        "line2_size": 94,
        "line2_color": "#ffe047",
        "sub": "DULU BAN MOBIL WARNANYA PUTIH!",
        "sub_size": 31,
        "sub_border": "rgba(250, 204, 21, 0.72)",
        "sub_fg": "#fefce8",
        "title_bottom_px": 150,
    },
    {
        "ep": 7,
        "out": "thumb_07_madu_3000_tahun.png",
        "page": "madu.html?capture=1",
        "ready_expr": "() => window.__MADU_READY === true",
        "time": 7.00,
        "badge": "MISTERI 3.000 TAHUN",
        "badge_bg": "#f59e0b",
        "badge_fg": "#1a0e02",
        "line1": "KENAPA MADU ASLI",
        "line1_size": 78,
        "line2": "GAK BISA BASI?",
        "line2_size": 92,
        "line2_color": "#ffe047",
        "sub": "MASIH LAYAK DIMAKAN DARI MAKAM FIRAUN!",
        "sub_size": 29,
        "sub_border": "rgba(245, 158, 11, 0.72)",
        "sub_fg": "#fffbeb",
        "title_bottom_px": 150,
    },
    {
        "ep": 8,
        "out": "thumb_08_jari_keriput.png",
        "page": "jari_keriput.html?capture=1",
        "ready_expr": "() => window.__JARI_READY === true",
        "time": 4.80,
        "badge": "RAHASIA TUBUH",
        "badge_bg": "#38bdf8",
        "badge_fg": "#081c2c",
        "line1": "KENAPA JARI",
        "line1_size": 94,
        "line2": "JADI KERIPUT?",
        "line2_size": 94,
        "line2_color": "#ffe047",
        "sub": "BUKAN MENYERAP AIR, TAPI PERINTAH OTAK!",
        "sub_size": 29,
        "sub_border": "rgba(56, 189, 248, 0.72)",
        "sub_fg": "#f0f9ff",
        "title_bottom_px": 150,
    },
    {
        "ep": 9,
        "out": "thumb_09_air_laut_asin.png",
        "page": "air_laut.html?capture=1",
        "ready_expr": "() => window.__AIR_READY === true",
        "time": 5.00,
        "badge": "SAINS ALAM",
        "badge_bg": "#06b6d4",
        "badge_fg": "#081c2c",
        "line1": "KENAPA AIR LAUT",
        "line1_size": 84,
        "line2": "RASANYA ASIN?",
        "line2_size": 94,
        "line2_color": "#60e6ff",
        "sub": "PADAHAL AIR SUNGAI ITU TAWAR!",
        "sub_size": 31,
        "sub_border": "rgba(6, 182, 212, 0.72)",
        "sub_fg": "#ecfeff",
        "title_bottom_px": 150,
    },
    {
        "ep": 10,
        "out": "thumb_10_planet_venus.png",
        "page": "venus.html?capture=1",
        "ready_expr": "() => window.__VENUS_READY === true",
        "time": 11.40,
        "badge": "FAKTA ANEH ANGKASA",
        "badge_bg": "#f59e0b",
        "badge_fg": "#1a0e02",
        "line1": "1 HARI DI VENUS",
        "line1_size": 86,
        "line2": "&gt; 1 TAHUN?!",
        "line2_size": 96,
        "line2_color": "#ffe047",
        "sub": "ULANG TAHUN SEBELUM HARI SELESAI!",
        "sub_size": 30,
        "sub_border": "rgba(245, 158, 11, 0.72)",
        "sub_fg": "#fffbeb",
        "title_bottom_px": 150,
    },
    {
        "ep": 11,
        "out": "thumb_11_kucing_mendarat.png",
        "page": "kucing.html?capture=1",
        "ready_expr": "() => window.__KUCING_READY === true",
        "time": 44.20,
        "badge": "FISIKA HEWAN",
        "badge_bg": "#fb923c",
        "badge_fg": "#1c0e04",
        "line1": "KENAPA KUCING",
        "line1_size": 88,
        "line2": "MENDARAT KAKI?",
        "line2_size": 88,
        "line2_color": "#ffe047",
        "sub": "TRIK PUTARAN NINJA DI UDARA!",
        "sub_size": 31,
        "sub_border": "rgba(251, 146, 60, 0.72)",
        "sub_fg": "#fff7ed",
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
async (spec) => {
  const stage = document.getElementById('stage');
  if (!stage) return null;

  // 0. Inject local Montserrat 800 & 900 @font-face
  if (!document.getElementById('local-montserrat-font')) {
    const st = document.createElement('style');
    st.id = 'local-montserrat-font';
    st.textContent = `
      @font-face {
        font-family: 'Montserrat';
        src: url('./assets/fonts/Montserrat-ExtraBold.woff2') format('woff2');
        font-weight: 800;
        font-style: normal;
        font-display: block;
      }
      @font-face {
        font-family: 'Montserrat';
        src: url('./assets/fonts/Montserrat-Black.woff2') format('woff2');
        font-weight: 900;
        font-style: normal;
        font-display: block;
      }
    `;
    document.head.appendChild(st);
  }
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  // 1. Hide burned-in video subtitles cleanly
  const subLayer = document.getElementById('subtitle-layer');
  if (subLayer) subLayer.style.display = 'none';

  // 2. Soft color pop on 3D WebGL canvas
  const canvasWrap = document.getElementById('canvas-wrap');
  if (canvasWrap) {
    canvasWrap.style.filter = 'contrast(1.07) saturate(1.14)';
  }

  // 3. Consistent top-left "TheGreat" watermark at (x=54px, y=110px)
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

  // 4. Inject Ep 12-15 unified style overlay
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
    };
  };
  return {
    badge: measure('thumb-badge'),
    line1: measure('thumb-line1'),
    line2: measure('thumb-line2'),
    sub: measure('thumb-sub'),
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


def make_showcase_sheet(paths_with_labels, out_path: Path, cols: int = 5):
    rows = (len(paths_with_labels) + cols - 1) // cols
    cell_w, cell_h = 324, 576
    header_h = 36
    pad = 14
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
        draw.text((x + 10, y + 10), label, fill=(255, 224, 85))
        with Image.open(img_path) as im:
            resized = im.convert("RGB").resize((cell_w, cell_h), Image.Resampling.LANCZOS)
            sheet.paste(resized, (x, y + header_h))
        draw.rectangle([x, y, x + cell_w, y + header_h + cell_h], outline=(78, 92, 114), width=2)

    sheet.save(out_path, optimize=True)


def run():
    THUMB_DIR.mkdir(parents=True, exist_ok=True)
    httpd, port = start_local_server(WORKSPACE)
    exe = find_chrome_executable()
    page_errors = []
    overflows = []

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
            page.on("pageerror", lambda err: page_errors.append(str(err)))

            for idx, spec in enumerate(EP1_11_SPECS, 1):
                url = f"http://127.0.0.1:{port}/{spec['page']}"
                print(f"[{idx}/11] Rendering {spec['out']} @ t={spec['time']:.2f}s...", flush=True)
                page.goto(url, wait_until="domcontentloaded", timeout=30000)
                page.wait_for_function(spec["ready_expr"], timeout=30000)
                page.evaluate("(t) => window.setSceneTime(t)", spec["time"])
                boxes = page.evaluate(OVERLAY_INJECT_JS, spec)
                page.wait_for_timeout(120)

                for k, b in (boxes or {}).items():
                    if b and (b["left"] < 24 or b["right"] > 1056):
                        overflows.append((spec["out"], k, b))

                out_png = THUMB_DIR / spec["out"]
                page.locator("#stage").screenshot(path=str(out_png), type="png")
                print(
                    f"       -> Saved ({os.path.getsize(out_png) // 1024} KB) | "
                    f"L1:[{boxes['line1']['left']}..{boxes['line1']['right']}] "
                    f"L2:[{boxes['line2']['left']}..{boxes['line2']['right']}]",
                    flush=True,
                )

            browser.close()
    finally:
        httpd.shutdown()

    all_entries = [(THUMB_DIR / fn, lbl) for (fn, lbl) in ALL_15_SHOWCASE_ENTRIES if (THUMB_DIR / fn).exists()]
    showcase = THUMB_DIR / "all_15_thumbnails_showcase.png"
    make_showcase_sheet(all_entries, showcase, cols=5)
    print(f"[Done] Unified 15-thumbnail showcase saved: {showcase}", flush=True)
    print(f"[QA] Page errors: {len(page_errors)} | Overflows: {len(overflows)}", flush=True)
    for ov in overflows:
        print("  OVERFLOW:", ov, flush=True)
    for err in page_errors:
        print("  ERROR:", err, flush=True)


if __name__ == "__main__":
    run()
