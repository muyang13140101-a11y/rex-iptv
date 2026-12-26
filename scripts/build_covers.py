#!/usr/bin/env python3
"""
Generate self-hosted, minimalist Apple-TV-grade JPEG covers in BOTH orientations for
every CCTV & satellite TV channel in dist/weishi-cctv.m3u:
  - c_<fnv1a8>.jpg : 640x360 (16:9 landscape) for backdropPath & line switcher cards
  - p_<fnv1a8>.jpg : 400x600 (2:3 portrait with 9:16 & detail-hero safe-zone) for posterPath / coverUrl

Design rules:
  - No boxes, borders, frames, LIVE pills, divider bars, or redundant subtitles.
  - Only clean gradient background + station logo (and station name when logo is icon-only or missing).
  - Automatic light/dark gradient adaptation so dark-ink logos stay crisp without needing a box.
"""

from __future__ import annotations

import concurrent.futures
import io
import json
import re
import urllib.parse
import urllib.request
from pathlib import Path
from typing import Dict, List, Optional, Tuple

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
M3U_PATH = ROOT / "dist" / "weishi-cctv.m3u"
COVERS_DIR = ROOT / "dist" / "covers"
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"

LAND_W, LAND_H = 640, 360
PORT_W, PORT_H = 400, 600

FONT_BOLD_CANDIDATES = [
    "C:/Windows/Fonts/msyhbd.ttc",
    "C:/Windows/Fonts/Dengb.ttf",
    "C:/Windows/Fonts/simhei.ttf",
    "C:/Windows/Fonts/msyh.ttc",
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
    "/usr/share/fonts/truetype/noto/NotoSansCJK-Bold.ttc",
    "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc",
]

CCTV_PALETTE = ((40, 15, 26), (14, 17, 30), (220, 56, 68))
WEISHI_PALETTES = [
    ((18, 28, 56), (11, 15, 28), (59, 130, 246)),   # Sapphire
    ((23, 24, 58), (13, 14, 30), (129, 140, 248)),  # Indigo
    ((13, 38, 48), (10, 17, 27), (20, 184, 166)),   # Teal
    ((34, 20, 52), (15, 14, 29), (168, 85, 247)),   # Violet
    ((19, 34, 52), (12, 17, 29), (56, 189, 248)),   # Sky
    ((38, 22, 34), (15, 16, 28), (244, 114, 182)),  # Rose Slate
]
LIGHT_PALETTE = ((246, 248, 252), (226, 232, 242))


def channel_hash(name: str) -> str:
    h = 0x811C9DC5
    for b in name.encode("utf-8"):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


def load_font(candidates: List[str], size: int) -> ImageFont.FreeTypeFont:
    for path in candidates:
        if Path(path).exists():
            indices = (0, 2) if path.lower().endswith((".ttc", ".otf")) else (0,)
            for idx in indices:
                try:
                    return ImageFont.truetype(path, size=size, index=idx)
                except Exception:
                    continue
    return ImageFont.load_default()


def make_gradient_bg(
    w: int,
    h: int,
    tl: Tuple[int, int, int],
    br: Tuple[int, int, int],
    accent: Tuple[int, int, int],
    light_mode: bool = False,
) -> Image.Image:
    base = Image.new("RGB", (w, h))
    px = base.load()
    for y in range(h):
        ty = y / float(h - 1)
        for x in range(w):
            tx = x / float(w - 1)
            t = 0.68 * ty + 0.32 * tx
            r = int(tl[0] + (br[0] - tl[0]) * t)
            g = int(tl[1] + (br[1] - tl[1]) * t)
            b = int(tl[2] + (br[2] - tl[2]) * t)
            px[x, y] = (r, g, b)

    glow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow)
    a1 = 26 if light_mode else 58
    a2 = 16 if light_mode else 34
    gdraw.ellipse((int(w * 0.45), -int(h * 0.22), int(w * 1.18), int(h * 0.56)), fill=(accent[0], accent[1], accent[2], a1))
    gdraw.ellipse((-int(w * 0.24), int(h * 0.48), int(w * 0.46), int(h * 1.18)), fill=(accent[0], accent[1], accent[2], a2))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=64))
    return Image.alpha_composite(base.convert("RGBA"), glow)


def fetch_station_logo(name: str) -> Optional[Image.Image]:
    candidates = [name]
    if name == "凤凰卫视中文台":
        candidates.append("凤凰中文")
    elif name == "凤凰卫视资讯台":
        candidates.append("凤凰资讯")
    elif name == "凤凰卫视香港台":
        candidates.append("凤凰香港")
    elif re.match(r"^CCTV\d+$", name):
        candidates.append("CCTV-" + name[4:])

    templates = [
        "https://live.fanmingming.com/tv/{}.png",
        "https://tb.zbds.top/logo/{}.png",
        "https://fastly.jsdelivr.net/gh/fanmingming/live@main/tv/{}.png",
    ]
    for cand in candidates:
        enc = urllib.parse.quote(cand, safe="")
        for tmpl in templates:
            url = tmpl.format(enc)
            try:
                req = urllib.request.Request(url, headers={"User-Agent": UA})
                with urllib.request.urlopen(req, timeout=8) as resp:
                    if resp.status != 200:
                        continue
                    raw = resp.read(2 * 1024 * 1024)
                    im = Image.open(io.BytesIO(raw)).convert("RGBA")
                    bbox = im.getbbox()
                    if bbox:
                        im = im.crop(bbox)
                    if im.width >= 16 and im.height >= 16:
                        return im
            except Exception:
                continue
    return None


def logo_needs_light_bg(im: Image.Image) -> bool:
    """Switch canvas to a clean light gradient when logo ink is genuinely dark (no box needed)."""
    pixels = list(im.get_flattened_data()) if hasattr(im, "get_flattened_data") else list(im.getdata())
    opaque = [p for p in pixels if p[3] > 60]
    if not opaque:
        return False
    lumas = [0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2] for p in opaque]
    avg_luma = sum(lumas) / float(len(lumas))
    bright_ratio = sum(1 for v in lumas if v > 205) / float(len(lumas))
    dark_ratio = sum(1 for v in lumas if v < 75) / float(len(lumas))
    if bright_ratio > 0.20:
        return False
    return avg_luma < 110 and dark_ratio > 0.35


def logo_has_wordmark(im: Image.Image) -> bool:
    """Wide station PNGs (aspect >= 1.55) already bundle icon + channel name."""
    return (im.width / float(max(1, im.height))) >= 1.55


def get_palette(name: str, group: str) -> Tuple[Tuple[int, int, int], Tuple[int, int, int], Tuple[int, int, int]]:
    if group == "央视频道":
        return CCTV_PALETTE
    idx = int(channel_hash(name), 16) % len(WEISHI_PALETTES)
    return WEISHI_PALETTES[idx]


def composite_clean_logo(
    canvas: Image.Image,
    logo: Image.Image,
    center_x: int,
    center_y: int,
    max_w: int,
    max_h: int,
    light_mode: bool = False,
) -> Tuple[Image.Image, Tuple[int, int, int, int]]:
    """Composite logo directly onto canvas with subtle soft drop shadow — no box, no frame."""
    scale = min(max_w / float(logo.width), max_h / float(logo.height))
    new_w = max(1, int(round(logo.width * scale)))
    new_h = max(1, int(round(logo.height * scale)))
    resized = logo.resize((new_w, new_h), Image.Resampling.LANCZOS)
    lx = center_x - new_w // 2
    ly = center_y - new_h // 2

    # Soft natural shadow using logo alpha mask only (zero box/border)
    alpha = resized.getchannel("A")
    shadow_alpha = alpha.point(lambda a: int(a * (0.16 if light_mode else 0.42)))
    shadow_layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    shadow_patch = Image.new("RGBA", (new_w, new_h), (8, 12, 24, 255))
    shadow_patch.putalpha(shadow_alpha)
    shadow_layer.paste(shadow_patch, (lx, ly + 6))
    shadow_layer = shadow_layer.filter(ImageFilter.GaussianBlur(radius=10))
    canvas = Image.alpha_composite(canvas, shadow_layer)

    canvas.alpha_composite(resized, (lx, ly))
    return canvas, (lx, ly, lx + new_w, ly + new_h)


def draw_clean_title(
    canvas: Image.Image,
    text: str,
    center_x: int,
    y: int,
    font_size: int,
    light_mode: bool = False,
) -> Image.Image:
    font = load_font(FONT_BOLD_CANDIDATES, font_size)
    tmp = ImageDraw.Draw(canvas)
    tb = tmp.textbbox((0, 0), text, font=font)
    tw = tb[2] - tb[0]
    tx = center_x - tw // 2 - tb[0]
    ty = y - tb[1]

    if not light_mode:
        sh_layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
        sdraw = ImageDraw.Draw(sh_layer)
        sdraw.text((tx, ty + 3), text, font=font, fill=(0, 0, 0, 120))
        sh_layer = sh_layer.filter(ImageFilter.GaussianBlur(radius=4))
        canvas = Image.alpha_composite(canvas, sh_layer)

    fg = (15, 23, 42, 245) if light_mode else (248, 250, 252, 250)
    draw = ImageDraw.Draw(canvas)
    draw.text((tx, ty), text, font=font, fill=fg)
    return canvas


def render_landscape(name: str, group: str, logo: Optional[Image.Image], out_path: Path) -> None:
    tl, br, accent = get_palette(name, group)
    light_mode = logo is not None and logo_needs_light_bg(logo)
    if light_mode:
        tl, br = LIGHT_PALETTE
    canvas = make_gradient_bg(LAND_W, LAND_H, tl, br, accent, light_mode=light_mode)

    if logo is not None:
        if logo_has_wordmark(logo):
            # Station PNG already carries icon + name: center cleanly with generous breathing room
            canvas, _ = composite_clean_logo(canvas, logo, LAND_W // 2, LAND_H // 2, max_w=460, max_h=190, light_mode=light_mode)
        else:
            # Icon-only PNG: stack icon cleanly above crisp channel name
            canvas, (_, _, _, y1) = composite_clean_logo(canvas, logo, LAND_W // 2, 134, max_w=160, max_h=136, light_mode=light_mode)
            title_size = 38 if len(name) <= 6 else (32 if len(name) <= 10 else 26)
            canvas = draw_clean_title(canvas, name, LAND_W // 2, y1 + 26, title_size, light_mode=light_mode)
    else:
        title_size = 64 if len(name) <= 4 else (52 if len(name) <= 6 else (42 if len(name) <= 9 else 34))
        font = load_font(FONT_BOLD_CANDIDATES, title_size)
        nb = ImageDraw.Draw(canvas).textbbox((0, 0), name, font=font)
        nh = nb[3] - nb[1]
        canvas = draw_clean_title(canvas, name, LAND_W // 2, (LAND_H - nh) // 2, title_size, light_mode=False)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.convert("RGB").save(out_path, format="JPEG", quality=88, optimize=True)


def render_portrait(name: str, group: str, logo: Optional[Image.Image], out_path: Path) -> None:
    """
    Render 400x600 (2:3) minimalist vertical poster:
      - All artwork sits inside x=[56..344] (9:16 safe) and y=[130..355] (clear of iOS
        status bar at top AND Rex detail-page title/button overlay at bottom).
      - Zero boxes, frames, LIVE pills, divider bars, or duplicate bottom titles.
    """
    tl, br, accent = get_palette(name, group)
    light_mode = logo is not None and logo_needs_light_bg(logo)
    if light_mode:
        tl, br = LIGHT_PALETTE
    canvas = make_gradient_bg(PORT_W, PORT_H, tl, br, accent, light_mode=light_mode)

    if logo is not None:
        if logo_has_wordmark(logo):
            # Wide station logo (icon + name) floating cleanly in the upper-middle safe zone
            canvas, _ = composite_clean_logo(canvas, logo, PORT_W // 2, 244, max_w=284, max_h=168, light_mode=light_mode)
        else:
            # Icon-only logo + crisp channel name, both strictly above y=355
            canvas, (_, _, _, y1) = composite_clean_logo(canvas, logo, PORT_W // 2, 202, max_w=148, max_h=136, light_mode=light_mode)
            title_size = 34 if len(name) <= 5 else (28 if len(name) <= 8 else 22)
            canvas = draw_clean_title(canvas, name, PORT_W // 2, y1 + 24, title_size, light_mode=light_mode)
    else:
        title_size = 44 if len(name) <= 4 else (36 if len(name) <= 6 else (28 if len(name) <= 9 else 22))
        font = load_font(FONT_BOLD_CANDIDATES, title_size)
        nb = ImageDraw.Draw(canvas).textbbox((0, 0), name, font=font)
        nh = nb[3] - nb[1]
        canvas = draw_clean_title(canvas, name, PORT_W // 2, 244 - nh // 2, title_size, light_mode=False)

    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.convert("RGB").save(out_path, format="JPEG", quality=88, optimize=True)


def parse_channels_from_m3u(path: Path) -> List[Tuple[str, str]]:
    seen = set()
    result: List[Tuple[str, str]] = []
    for line in path.read_text(encoding="utf-8").splitlines():
        if not line.startswith("#EXTINF"):
            continue
        m_group = re.search(r'group-title="([^"]*)"', line)
        group = m_group.group(1) if m_group else "其他频道"
        name = line.rsplit(",", 1)[-1].strip()
        if name and name not in seen:
            seen.add(name)
            result.append((name, group))
    return result


def main() -> int:
    COVERS_DIR.mkdir(parents=True, exist_ok=True)
    channels = parse_channels_from_m3u(M3U_PATH)
    print(f"[INFO] Generating 16:9 + 2:3/9:16 covers for {len(channels)} channels ...")

    def process_one(pair: Tuple[str, str]) -> Tuple[str, str, bool]:
        name, group = pair
        h = channel_hash(name)
        logo = fetch_station_logo(name)
        render_landscape(name, group, logo, COVERS_DIR / f"c_{h}.jpg")
        render_portrait(name, group, logo, COVERS_DIR / f"p_{h}.jpg")
        return name, h, logo is not None

    with_logo = 0
    manifest: Dict[str, Dict[str, str]] = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
        for name, h, has_logo in pool.map(process_one, channels):
            manifest[name] = {"landscape": f"c_{h}.jpg", "portrait": f"p_{h}.jpg"}
            if has_logo:
                with_logo += 1

    for slug, title, grp in [
        ("default_weishi", "卫视频道", "卫视频道"),
        ("default_cctv", "央视频道", "央视频道"),
        ("default_tv", "电视直播", "电视直播"),
    ]:
        render_landscape(title, grp, None, COVERS_DIR / f"{slug}.jpg")
        render_portrait(title, grp, None, COVERS_DIR / f"{slug}_p.jpg")

    (COVERS_DIR / "index.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    total_kb = sum(p.stat().st_size for p in COVERS_DIR.glob("*.jpg")) / 1024.0
    print(f"[DONE] Generated {len(channels) * 2} channel covers ({with_logo} with real logos) + 6 defaults. Total size: {total_kb:.1f} KB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
