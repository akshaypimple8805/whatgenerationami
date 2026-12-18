#!/usr/bin/env python3
"""Generate WhatGenerationAmI brand icons, favicons, manifest.webmanifest, and 1200x630 OG image."""
from pathlib import Path
import json
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
IMG_DIR = ROOT / "assets" / "img"
IMG_DIR.mkdir(parents=True, exist_ok=True)

# Editorial Daylight Ivory + Cobalt & Amber palette (unique per-site aesthetic)
IVORY = (252, 250, 245, 255)      # #fcfaf5
SURFACE = (243, 240, 232, 255)    # #f3f0e8
BORDER = (221, 214, 200, 255)     # #ddd6c8
INK = (15, 23, 42, 255)           # #0f172a
MUTED = (71, 85, 105, 255)        # #475569
COBALT = (29, 78, 216, 255)       # #1d4ed8
COBALT_DARK = (30, 58, 138, 255)  # #1e3a8a
COBALT_SOFT = (219, 234, 254, 255)# #dbeafe
AMBER = (217, 119, 6, 255)        # #d97706
AMBER_SOFT = (254, 243, 199, 255) # #fef3c7
EMERALD = (5, 150, 105, 255)      # #059669
WHITE = (255, 255, 255, 255)


def write_favicon_svg() -> None:
    svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none">
  <defs>
    <linearGradient id="wgaBg" x1="4" y1="4" x2="60" y2="60" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#1d4ed8"/>
      <stop offset="100%" stop-color="#1e3a8a"/>
    </linearGradient>
  </defs>
  <rect x="4" y="4" width="56" height="56" rx="15" fill="url(#wgaBg)"/>
  <rect x="13" y="16" width="22" height="7" rx="3.5" fill="#93c5fd"/>
  <rect x="18" y="28" width="28" height="7" rx="3.5" fill="#ffffff"/>
  <rect x="24" y="40" width="25" height="7" rx="3.5" fill="#fbbf24"/>
  <circle cx="49" cy="19.5" r="5" fill="#fbbf24" stroke="#ffffff" stroke-width="2"/>
</svg>
"""
    (ROOT / "favicon.svg").write_text(svg, encoding="utf-8")


def draw_brand_icon(size: int) -> Image.Image:
    scale = 4
    s = size * scale
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)

    pad = int(s * 0.06)
    rad = int(s * 0.23)
    d.rounded_rectangle([pad, pad, s - pad, s - pad], radius=rad, fill=COBALT)

    bars = [
        (0.20, 0.25, 0.56, 0.36, (147, 197, 253, 255)),
        (0.28, 0.44, 0.74, 0.55, WHITE),
        (0.36, 0.63, 0.80, 0.74, AMBER),
    ]
    for x0, y0, x1, y1, fill in bars:
        d.rounded_rectangle(
            [int(s * x0), int(s * y0), int(s * x1), int(s * y1)],
            radius=int(s * 0.055),
            fill=fill,
        )

    dot_r = int(s * 0.085)
    dx, dy = int(s * 0.76), int(s * 0.305)
    d.ellipse([dx - dot_r, dy - dot_r, dx + dot_r, dy + dot_r], fill=AMBER, outline=WHITE, width=max(2, int(s * 0.03)))

    return img.resize((size, size), Image.Resampling.LANCZOS)


def load_font(size: int, bold: bool = False):
    candidates = [
        f"C:/Windows/Fonts/{'segoeuib.ttf' if bold else 'segoeui.ttf'}",
        f"C:/Windows/Fonts/{'arialbd.ttf' if bold else 'arial.ttf'}",
    ]
    for p in candidates:
        if Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()


def build_og_image() -> None:
    w, h = 1200, 630
    img = Image.new("RGBA", (w, h), IVORY)
    d = ImageDraw.Draw(img)

    # Top accent stripe & subtle background card
    d.rectangle([0, 0, w, 12], fill=COBALT)
    d.rounded_rectangle([54, 48, w - 54, h - 48], radius=28, fill=WHITE, outline=BORDER, width=2)

    icon = draw_brand_icon(72)
    img.paste(icon, (96, 86), icon)

    f_brand = load_font(34, bold=True)
    f_badge = load_font(20, bold=True)
    f_h1 = load_font(54, bold=True)
    f_sub = load_font(28, bold=False)
    f_chip = load_font(22, bold=True)
    f_stat_k = load_font(18, bold=True)
    f_stat_v = load_font(28, bold=True)

    d.text((186, 98), "WhatGenerationAmI", font=f_brand, fill=INK)
    d.rounded_rectangle([850, 92, 1104, 140], radius=24, fill=COBALT_SOFT)
    d.text((878, 104), "1901 to 2039 + Beta", font=f_badge, fill=COBALT_DARK)

    d.text((96, 194), "What Generation Am I?", font=f_h1, fill=INK)
    d.text((96, 268), "Birth Year Calculator, Pew vs McCrindle & Cusp Detector", font=f_sub, fill=MUTED)

    chips = [
        ("Gen Beta", AMBER_SOFT, (146, 64, 14, 255)),
        ("Gen Alpha", COBALT_SOFT, COBALT_DARK),
        ("Gen Z", (209, 250, 229, 255), EMERALD),
        ("Millennial", AMBER_SOFT, (146, 64, 14, 255)),
        ("Gen X & Boomer", SURFACE, INK),
    ]
    cx = 96
    for label, bg, fg in chips:
        tw = int(d.textlength(label, font=f_chip))
        d.rounded_rectangle([cx, 336, cx + tw + 36, 386], radius=12, fill=bg, outline=BORDER, width=1)
        d.text((cx + 18, 348), label, font=f_chip, fill=fg)
        cx += tw + 50

    cards = [
        ("CUSP DETECTION", "Xennial & Zillennial", COBALT),
        ("11 STUDIO TOOLS", "Chart, Quiz & Family", AMBER),
        ("PRIVACY MODEL", "100% Client-Side", EMERALD),
    ]
    card_w = 320
    for i, (k, v, bar) in enumerate(cards):
        x0 = 96 + i * (card_w + 24)
        d.rounded_rectangle([x0, 428, x0 + card_w, 540], radius=16, fill=IVORY, outline=BORDER, width=2)
        d.rectangle([x0 + 18, 446, x0 + card_w - 18, 452], fill=bar)
        d.text((x0 + 20, 466), k, font=f_stat_k, fill=MUTED)
        d.text((x0 + 20, 492), v, font=f_stat_v, fill=INK)

    img.convert("RGB").save(IMG_DIR / "og-image.png", "PNG", optimize=True)


def write_manifest() -> None:
    manifest = {
        "name": "WhatGenerationAmI: Birth Year & Generation Calculator",
        "short_name": "WhatGenerationAmI",
        "start_url": "/",
        "display": "standalone",
        "background_color": "#fcfaf5",
        "theme_color": "#1d4ed8",
        "icons": [
            {"src": "/assets/img/icon-192.png", "sizes": "192x192", "type": "image/png"},
            {"src": "/assets/img/icon-512.png", "sizes": "512x512", "type": "image/png"},
        ],
    }
    (ROOT / "manifest.webmanifest").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8")


def main() -> None:
    write_favicon_svg()
    for sz, fn in [(16, "favicon-16x16.png"), (32, "favicon-32x32.png"), (180, "apple-touch-icon.png"), (192, "icon-192.png"), (512, "icon-512.png")]:
        draw_brand_icon(sz).save(IMG_DIR / fn, "PNG")
    draw_brand_icon(32).save(ROOT / "favicon.ico", format="ICO", sizes=[(16, 16), (32, 32)])
    build_og_image()
    write_manifest()
    print("GEN_ASSETS_GENERATED_OK")


if __name__ == "__main__":
    main()
