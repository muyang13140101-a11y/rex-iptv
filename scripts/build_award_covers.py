#!/usr/bin/env python3
"""
Render frameless SVG-crafted 16:9 horizontal cards via headless Edge sprite sheets:
  - Module icon: dist/awards/icon.png (512x512, from dist/awards/icon.svg)
  - Level 1 (12 awards): dist/awards/covers/c_<aid>.jpg (640x360) via 3x4 grid (1920x1440)
  - Level 2 (all years 1929-2027): dist/awards/years/y_<year>.jpg (640x360) via 4x5 grids (2560x1800)

Zero boxes, borders, or frames — pure cinematic gradient + sculptural emblem + crisp typography.
"""

from __future__ import annotations

import subprocess
import tempfile
from pathlib import Path
from typing import Dict, List, Tuple

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
OUT_COVERS = ROOT / "dist" / "awards" / "covers"
OUT_YEARS = ROOT / "dist" / "awards" / "years"
ICON_SVG = ROOT / "dist" / "awards" / "icon.svg"
ICON_PNG = ROOT / "dist" / "awards" / "icon.png"

EDGE_CANDIDATES = [
    r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    r"C:\Program Files\Microsoft\Edge\Application\msedge.exe",
]

# Sculptural SVG emblems (viewBox 0 0 120 120)
EMBLEMS: Dict[str, str] = {
    # Academy Awards statuette
    "oscars": """
      <circle cx="60" cy="19" r="8.5" fill="url(#g)"/>
      <path d="M46 33c0-3 3-5 14-5s14 2 14 5l-2 20c0 4-3 7-5 10l-1 27h4v6H50v-6h4l-1-27c-2-3-5-6-5-10l-2-20z" fill="url(#g)"/>
      <path d="M48 96h24l2 8H46l2-8z" fill="url(#g)"/>
      <rect x="40" y="104" width="40" height="8" rx="2" fill="url(#g)"/>
    """,
    # Emmy winged globe
    "emmy": """
      <ellipse cx="60" cy="103" rx="24" ry="5.5" fill="url(#g)"/>
      <rect x="57" y="64" width="6" height="36" rx="2" fill="url(#g)"/>
      <circle cx="60" cy="48" r="18" fill="none" stroke="url(#g)" stroke-width="3.6"/>
      <ellipse cx="60" cy="48" rx="18" ry="8" fill="none" stroke="url(#g)" stroke-width="2.4"/>
      <ellipse cx="60" cy="48" rx="8" ry="18" fill="none" stroke="url(#g)" stroke-width="2.4"/>
      <path d="M43 44c-12-8-22-18-29-30 14 6 24 14 33 22z" fill="url(#g)"/>
      <path d="M77 44c12-8 22-18 29-30-14 6-24 14-33 22z" fill="url(#g)"/>
      <path d="M45 52c-10-4-19-10-26-18 12 4 21 9 28 14z" fill="url(#g)" opacity="0.82"/>
      <path d="M75 52c10-4 19-10 26-18-12 4-21 9-28 14z" fill="url(#g)" opacity="0.82"/>
    """,
    # BAFTA sculpted bronze-gold asymmetric classical theatrical mask
    "bafta": """
      <path d="M27 23c10-7 22-10 33-10s23 3 33 10c2 39-10 73-33 86C37 96 25 62 27 23z" fill="url(#g)"/>
      <path d="M60 13c11 0 23 3 33 10 2 39-10 73-33 86V13z" fill="#000" opacity="0.16"/>
      <path d="M36 45c5-5 13-5 18 0-5 3-13 3-18 0z" fill="#101522"/>
      <path d="M66 45c5-5 13-5 18 0-5 3-13 3-18 0z" fill="#101522"/>
      <path d="M35 38c6-4 14-4 20 1" fill="none" stroke="#101522" stroke-width="2.4" stroke-linecap="round" opacity="0.7"/>
      <path d="M65 39c6-5 14-5 20-1" fill="none" stroke="#101522" stroke-width="2.4" stroke-linecap="round" opacity="0.7"/>
      <path d="M60 41l-4 25h8l-4-25z" fill="#101522" opacity="0.55"/>
      <path d="M46 79c4 5 9 7 14 7s10-2 14-7c-4 1-9 2-14 2s-10-1-14-2z" fill="#101522"/>
    """,
    # Golden Globe sphere + wrapped filmstrip ribbon + pedestal
    "golden_globe": """
      <circle cx="60" cy="44" r="24" fill="url(#g)"/>
      <path d="M28 52c14-14 50-16 64-2" fill="none" stroke="#24180D" stroke-width="5" stroke-linecap="round" opacity="0.55"/>
      <path d="M30 40c16 14 44 16 60 4" fill="none" stroke="#FFF2C6" stroke-width="3.2" stroke-linecap="round" opacity="0.85"/>
      <path d="M55 68h10l3 24H52l3-24z" fill="url(#g)"/>
      <path d="M40 92h40l4 14H36l4-14z" fill="url(#g)"/>
    """,
    # Cannes Palme d'Or palm branch
    "cannes": """
      <path d="M24 96C40 72 62 46 92 22" fill="none" stroke="url(#g)" stroke-width="4" stroke-linecap="round"/>
      <g fill="url(#g)">
        <path d="M42 78c-10-12-12-26-8-38 8 12 12 24 12 36z"/>
        <path d="M52 64c-10-14-10-28-4-40 8 12 10 26 8 38z"/>
        <path d="M64 50c-8-14-6-26 2-36 6 12 6 24 2 34z"/>
        <path d="M76 38c-4-12 0-22 8-28 2 10 0 20-6 26z"/>
        <path d="M46 80c12 4 26 2 38-6-12-4-24-4-36 0z"/>
        <path d="M56 68c14 2 28-2 38-12-12-2-24 0-36 6z"/>
        <path d="M68 54c12 0 24-4 34-14-12-2-22 2-32 8z"/>
        <path d="M80 42c10-2 20-8 26-16-10 0-18 4-24 10z"/>
      </g>
    """,
    # Venice Winged Lion (Leone d'Oro)
    "venice": """
      <path d="M18 30c18-8 38-4 52 8-14 0-26 4-36 12-8-4-13-11-16-20z" fill="url(#g)"/>
      <path d="M24 44c14-4 28-2 40 6-12 1-22 5-30 11-5-4-8-10-10-17z" fill="url(#g)" opacity="0.82"/>
      <path d="M76 28c9 0 16 7 16 15 0 5-2 9-6 12l6 10-8 4-5-7c-4 2-8 5-11 10l-3 18h-9l2-15-16 3-7 12h-9l6-17c-6-2-10-7-9-13 2-8 14-14 28-14 6 0 12 2 16 5 2-3 3-7 3-11 0-7 3-12 6-12z" fill="url(#g)"/>
      <path d="M86 68h16v22H86z" fill="url(#g)" opacity="0.85"/>
      <rect x="20" y="92" width="84" height="7" rx="3" fill="url(#g)"/>
    """,
    # Berlin Golden Bear standing trophy silhouette
    "berlin": """
      <circle cx="52" cy="18" r="4.5" fill="url(#g)"/>
      <circle cx="68" cy="18" r="4.5" fill="url(#g)"/>
      <ellipse cx="60" cy="26" rx="10" ry="9" fill="url(#g)"/>
      <path d="M47 36c4-3 22-3 26 0l13 14-5 6-9-7-2 18 4 27H63l-3-20-3 20H46l4-27-2-18-9 7-5-6 13-14z" fill="url(#g)"/>
      <rect x="40" y="96" width="40" height="9" rx="2.5" fill="url(#g)"/>
    """,
    # Golden Horse rearing stallion emblem
    "golden_horse": """
      <path d="M74 16l6 8 10 4-3 6-9 2-4 10c4 8 4 18-1 26l9 18-7 4-9-15-11 3-9 18h-8l7-19-14 6-7-5 14-10c2-12 10-22 22-27l5-15c3-8 6-12 9-14z" fill="url(#g)"/>
      <path d="M36 66c-8 2-14 8-17 16 4-2 10-5 17-6z" fill="url(#g)" opacity="0.85"/>
      <rect x="30" y="102" width="60" height="6" rx="3" fill="url(#g)"/>
    """,
    # HKFA goddess holding pearl
    "hkfa": """
      <circle cx="60" cy="22" r="8" fill="url(#g)"/>
      <path d="M60 32c-6 0-12 4-14 10-8 12-16 24-22 38 14-8 24-12 30-12l-6 36h24l-6-36c6 0 16 4 30 12-6-14-14-26-22-38-2-6-8-10-14-10z" fill="url(#g)"/>
      <path d="M38 16c6 6 14 10 22 10s16-4 22-10" fill="none" stroke="url(#g)" stroke-width="3.2" stroke-linecap="round"/>
      <rect x="42" y="104" width="36" height="6" rx="2" fill="url(#g)"/>
    """,
    # Golden Rooster crowing with arched tail plumes
    "golden_rooster": """
      <path d="M70 18c4-5 11-4 11 2 5-1 8 4 4 8l8 4-9 4c4 10 2 23-5 32-7 9-17 13-27 12l-2 16h12v6H40v-6h6l2-16c-12-3-22-13-25-27 9 1 17 6 23 14 4-12 11-23 20-31l-2-10c2-4 4-6 6-8z" fill="url(#g)"/>
      <path d="M22 50c-6 8-8 18-5 28 3-8 8-14 15-17z" fill="url(#g)" opacity="0.82"/>
    """,
    # Critics Choice star + ribbon arc
    "critics_choice": """
      <path d="M60 18l11.5 23.4 25.8 3.8-18.7 18.2 4.4 25.7L60 76.9 37 89.1l4.4-25.7-18.7-18.2 25.8-3.8L60 18z" fill="url(#g)"/>
      <path d="M24 97c22 11 50 11 72 0" fill="none" stroke="url(#g)" stroke-width="4" stroke-linecap="round" opacity="0.85"/>
    """,
    # SAG dual classical Comedy & Tragedy theatrical masks
    "sag": """
      <g transform="translate(18, 6) rotate(8 50 50)" opacity="0.68">
        <path d="M36 22c8-5 16-7 24-7s16 2 24 7c2 28-8 53-24 63-16-10-26-35-24-63z" fill="url(#g)"/>
        <path d="M45 43c4-3 9-3 12 0-4 2-8 2-12 0z" fill="#10141E"/>
        <path d="M63 43c4-3 9-3 12 0-4 2-8 2-12 0z" fill="#10141E"/>
        <path d="M50 67c4-5 16-5 20 0" fill="none" stroke="#10141E" stroke-width="3.4" stroke-linecap="round"/>
      </g>
      <g transform="translate(-14, 2) rotate(-8 50 50)">
        <path d="M32 24c8-5 17-7 25-7s17 2 25 7c2 29-8 55-25 65-17-10-27-36-25-65z" fill="url(#g)"/>
        <path d="M41 44c4-3 9-3 13 0-4 2-9 2-13 0z" fill="#10141E"/>
        <path d="M60 44c4-3 9-3 13 0-4 2-9 2-13 0z" fill="#10141E"/>
        <path d="M46 64c4 6 18 6 22 0" fill="none" stroke="#10141E" stroke-width="3.6" stroke-linecap="round"/>
      </g>
    """,
}

# (aid, zh_title, en_title, bg_start, bg_end, accent_mid, grad_top, grad_bot)
AWARD_STYLES: List[Tuple[str, str, str, str, str, str, str, str]] = [
    ("oscars",         "奥斯卡金像奖", "ACADEMY AWARDS",     "#2E220E", "#100E0C", "#E5B95C", "#FFF0C2", "#9B6E20"),
    ("emmy",           "艾美奖",       "EMMY AWARDS",        "#2A2010", "#0E0F16", "#DFB14F", "#FFF0C2", "#9B6E20"),
    ("bafta",          "英国学院奖",   "BAFTA",              "#161E34", "#0C0E16", "#D4B168", "#FFF0C2", "#926B28"),
    ("golden_globe",   "金球奖",       "GOLDEN GLOBE",       "#301E0E", "#100E12", "#E8BA5D", "#FFF0C2", "#9B6E20"),
    ("cannes",         "戛纳电影节",   "FESTIVAL DE CANNES", "#2C1616", "#0F0D12", "#DDA94E", "#FFF0C2", "#9B6E20"),
    ("venice",         "威尼斯电影节", "LA BIENNALE",        "#26121C", "#0E0D14", "#D6A654", "#FFF0C2", "#9B6E20"),
    ("berlin",         "柏林电影节",   "BERLINALE",          "#1C1626", "#0D0D12", "#D8B05E", "#FFF0C2", "#9B6E20"),
    ("golden_horse",   "金马奖",       "GOLDEN HORSE",       "#2E1810", "#100D10", "#E4B24E", "#FFF0C2", "#9B6E20"),
    ("hkfa",           "香港金像奖",   "HKFA",               "#281418", "#0E0D14", "#DCA854", "#FFF0C2", "#9B6E20"),
    ("golden_rooster", "中国金鸡奖",   "GOLDEN ROOSTER",     "#301212", "#100C0E", "#E6AC50", "#FFF0C2", "#9B6E20"),
    ("critics_choice", "评论家选择奖", "CRITICS CHOICE",     "#122034", "#0C0F18", "#68B0FF", "#E6F2FF", "#2F6DB5"),
    ("sag",            "演员工会奖",   "SAG AWARDS",         "#161C2C", "#0C0E14", "#D4B46E", "#FFF0C2", "#926B28"),
]


def find_edge() -> str:
    for p in EDGE_CANDIDATES:
        if Path(p).exists():
            return p
    raise RuntimeError("Microsoft Edge not found for headless SVG rendering")


def run_edge_shot(edge: str, html_path: Path, png_out: Path, width: int, height: int) -> None:
    cmd = [
        edge,
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        f"--window-size={width},{height}",
        f"--screenshot={png_out}",
        html_path.as_uri(),
    ]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def build_awards_sheet_html(cols: int = 3) -> Tuple[str, int, int]:
    rows = (len(AWARD_STYLES) + cols - 1) // cols
    total_w = cols * 640
    total_h = rows * 360
    blocks = []
    for idx, (aid, title, en, c1, c2, accent, gtop, gbot) in enumerate(AWARD_STYLES):
        emblem = EMBLEMS[aid].replace("url(#g)", f"url(#g_{idx})")
        fs = 46 if len(title) <= 5 else 40
        blocks.append(f"""
        <div class="card" style="background:
          radial-gradient(circle at 22% 45%, {accent}33 0%, transparent 56%),
          radial-gradient(circle at 86% 18%, {accent}22 0%, transparent 48%),
          linear-gradient(135deg, {c1} 0%, {c2} 100%);">
          <svg class="emblem" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="g_{idx}" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="{gtop}"/>
                <stop offset="50%" stop-color="{accent}"/>
                <stop offset="100%" stop-color="{gbot}"/>
              </linearGradient>
            </defs>
            {emblem}
          </svg>
          <div class="meta">
            <div class="title" style="font-size:{fs}px">{title}</div>
            <div class="en" style="color:{accent}">{en}</div>
          </div>
        </div>""")
    body = "\n".join(blocks)
    html = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:{total_w}px; height:{total_h}px; overflow:hidden; background:#0b0b10; }}
.grid {{ display:grid; grid-template-columns: repeat({cols}, 640px); grid-auto-rows: 360px; width:{total_w}px; }}
.card {{
  width:640px; height:360px; position:relative; overflow:hidden;
  display:flex; align-items:center; justify-content:flex-start;
  padding: 0 46px 0 52px; gap: 34px;
  font-family: "Microsoft YaHei UI", "Microsoft YaHei", "Segoe UI", sans-serif;
}}
.emblem {{ width:156px; height:156px; flex:0 0 156px; filter: drop-shadow(0 12px 28px rgba(0,0,0,0.48)); }}
.meta {{ display:flex; flex-direction:column; gap:10px; }}
.title {{ font-weight:700; color:#F8FAFC; letter-spacing:2px; line-height:1.15; text-shadow:0 6px 24px rgba(0,0,0,0.45); }}
.en {{ font-size:15px; font-weight:600; letter-spacing:3.2px; opacity:0.92; }}
</style></head><body><div class="grid">{body}</div></body></html>"""
    return html, total_w, total_h


def build_portraits_sheet_html(cols: int = 4) -> Tuple[str, int, int]:
    rows = (len(AWARD_STYLES) + cols - 1) // cols
    total_w = cols * 400
    total_h = rows * 600
    blocks = []
    for idx, (aid, title, en, c1, c2, accent, gtop, gbot) in enumerate(AWARD_STYLES):
        emblem = EMBLEMS[aid].replace("url(#g)", f"url(#pg_{idx})")
        fs = 38 if len(title) <= 5 else 32
        blocks.append(f"""
        <div class="pcard" style="background:
          radial-gradient(circle at 50% 34%, {accent}33 0%, transparent 56%),
          radial-gradient(circle at 80% 82%, {accent}1E 0%, transparent 50%),
          linear-gradient(155deg, {c1} 0%, {c2} 100%);">
          <svg class="pemblem" viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <linearGradient id="pg_{idx}" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="{gtop}"/>
                <stop offset="50%" stop-color="{accent}"/>
                <stop offset="100%" stop-color="{gbot}"/>
              </linearGradient>
            </defs>
            {emblem}
          </svg>
          <div class="ptitle" style="font-size:{fs}px">{title}</div>
          <div class="pen" style="color:{accent}">{en}</div>
        </div>""")
    body = "\n".join(blocks)
    html = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:{total_w}px; height:{total_h}px; overflow:hidden; background:#0b0b10; }}
.grid {{ display:grid; grid-template-columns: repeat({cols}, 400px); grid-auto-rows: 600px; width:{total_w}px; }}
.pcard {{
  width:400px; height:600px; position:relative; overflow:hidden;
  display:flex; flex-direction:column; align-items:center; justify-content:center;
  padding: 0 28px; gap: 16px; text-align:center;
  font-family: "Microsoft YaHei UI", "Microsoft YaHei", "Segoe UI", sans-serif;
}}
.pemblem {{ width:136px; height:136px; margin-bottom:8px; filter: drop-shadow(0 12px 28px rgba(0,0,0,0.48)); }}
.ptitle {{ font-weight:700; color:#F8FAFC; letter-spacing:2px; line-height:1.2; text-shadow:0 6px 24px rgba(0,0,0,0.45); }}
.pen {{ font-size:13px; font-weight:600; letter-spacing:2.6px; opacity:0.9; }}
</style></head><body><div class="grid">{body}</div></body></html>"""
    return html, total_w, total_h


def build_years_sheet_html(years: List[int], cols: int = 4, rows: int = 5) -> Tuple[str, int, int]:
    total_w = cols * 640
    total_h = rows * 360
    cells = []
    for y in years:
        c1 = "#221A10" if y >= 2000 else ("#1E1812" if y >= 1970 else "#1A1514")
        cells.append(f"""
        <div class="ycard" style="background:
          radial-gradient(circle at 50% 44%, rgba(229,185,92,0.22) 0%, rgba(229,185,92,0.04) 48%, transparent 72%),
          linear-gradient(135deg, {c1} 0%, #0D0E14 100%);">
          <div class="year">{y}</div>
        </div>""")
    grid_html = "\n".join(cells)
    html = f"""<!doctype html>
<html><head><meta charset="utf-8"><style>
* {{ margin:0; padding:0; box-sizing:border-box; }}
html, body {{ width:{total_w}px; height:{total_h}px; overflow:hidden; background:#0b0b10; }}
.grid {{ display:grid; grid-template-columns: repeat({cols}, 640px); grid-auto-rows: 360px; width:{total_w}px; }}
.ycard {{
  width:640px; height:360px; display:flex; align-items:center; justify-content:center;
  font-family: "Segoe UI", "Bahnschrift", "Microsoft YaHei UI", sans-serif;
}}
.year {{
  font-size:90px; font-weight:800; letter-spacing:3px; line-height:1;
  background: linear-gradient(180deg, #FFF3CE 0%, #E5B95C 60%, #A97724 100%);
  -webkit-background-clip: text; color: transparent;
  filter: drop-shadow(0 10px 24px rgba(0,0,0,0.5));
}}
</style></head><body><div class="grid">{grid_html}</div></body></html>"""
    return html, total_w, total_h


def main() -> int:
    OUT_COVERS.mkdir(parents=True, exist_ok=True)
    OUT_YEARS.mkdir(parents=True, exist_ok=True)
    edge = find_edge()

    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)

        # 1) Module Icon (512x512)
        if ICON_SVG.exists():
            icon_html = tmp / "icon.html"
            svg_txt = ICON_SVG.read_text(encoding="utf-8")
            icon_html.write_text(
                f"<!doctype html><html><body style='margin:0;background:transparent'>{svg_txt}</body></html>",
                encoding="utf-8",
            )
            run_edge_shot(edge, icon_html, ICON_PNG, 512, 512)
            print(f"[ICON] Rendered {ICON_PNG}")

        # 2) All 12 Award Horizontal Cards in 1 3x4 sprite sheet (1920x1440)
        cols_a = 3
        a_html_str, aw, ah = build_awards_sheet_html(cols=cols_a)
        awards_html = tmp / "awards_sheet.html"
        awards_png = tmp / "awards_sheet.png"
        awards_html.write_text(a_html_str, encoding="utf-8")
        run_edge_shot(edge, awards_html, awards_png, aw, ah)
        with Image.open(awards_png) as sheet:
            assert sheet.size == (aw, ah), f"Expected awards sheet {(aw, ah)}, got {sheet.size}"
            for idx, row in enumerate(AWARD_STYLES):
                aid = row[0]
                r, c = divmod(idx, cols_a)
                crop = sheet.crop((c * 640, r * 360, (c + 1) * 640, (r + 1) * 360)).convert("RGB")
                crop.save(OUT_COVERS / f"c_{aid}.jpg", format="JPEG", quality=90, optimize=True)
        print(f"[COVERS] Rendered {len(AWARD_STYLES)} horizontal award cards in {OUT_COVERS}")

        # 2b) All 12 Award Portrait Detail Posters in 1 4x3 sprite sheet (1600x1800)
        cols_p = 4
        p_html_str, pw, ph = build_portraits_sheet_html(cols=cols_p)
        portraits_html = tmp / "portraits_sheet.html"
        portraits_png = tmp / "portraits_sheet.png"
        portraits_html.write_text(p_html_str, encoding="utf-8")
        run_edge_shot(edge, portraits_html, portraits_png, pw, ph)
        with Image.open(portraits_png) as psheet:
            assert psheet.size == (pw, ph), f"Expected portraits sheet {(pw, ph)}, got {psheet.size}"
            for idx, row in enumerate(AWARD_STYLES):
                aid = row[0]
                r, c = divmod(idx, cols_p)
                crop = psheet.crop((c * 400, r * 600, (c + 1) * 400, (r + 1) * 600)).convert("RGB")
                crop.save(OUT_COVERS / f"p_{aid}.jpg", format="JPEG", quality=90, optimize=True)
        print(f"[PORTRAITS] Rendered {len(AWARD_STYLES)} portrait award posters in {OUT_COVERS}")

        # 3) All 99 Year Horizontal Cards (1929-2027) in 5 chunks of 4x5 sprite sheets (2560x1800)
        years = list(range(1929, 2028))
        cols_y, rows_y = 4, 5
        chunk_size = cols_y * rows_y
        for s_idx in range(0, len(years), chunk_size):
            batch = years[s_idx : s_idx + chunk_size]
            y_html_str, tw, th = build_years_sheet_html(batch, cols=cols_y, rows=rows_y)
            years_html = tmp / f"years_sheet_{s_idx}.html"
            years_png = tmp / f"years_sheet_{s_idx}.png"
            years_html.write_text(y_html_str, encoding="utf-8")
            run_edge_shot(edge, years_html, years_png, tw, th)
            with Image.open(years_png) as ysheet:
                assert ysheet.size == (tw, th), f"Expected years sheet {(tw, th)}, got {ysheet.size}"
                for idx, y in enumerate(batch):
                    r, c = divmod(idx, cols_y)
                    crop = ysheet.crop((c * 640, r * 360, (c + 1) * 640, (r + 1) * 360)).convert("RGB")
                    crop.save(OUT_YEARS / f"y_{y}.jpg", format="JPEG", quality=88, optimize=True)
        print(f"[YEARS] Rendered {len(years)} horizontal year cards in {OUT_YEARS}")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
