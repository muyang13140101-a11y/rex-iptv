#!/usr/bin/env python3
"""
Generate self-hosted, Apple-TV-grade 16:9 JPEG covers for all CCTV & satellite TV channels
in dist/weishi-cctv.m3u, using pure ASCII FNV-1a filenames under dist/covers/.

Why self-hosted JPEG covers?
1. Zero dependency on third-party Cloudflare logo hosts (like live.fanmingming.cn) that may be
   blocked/reset in Mainland China.
2. Pure ASCII URLs served from the exact same mirror (GitHub Pages / Fastly / Gcore / jsDelivr)
   that already loaded the playlist.
3. Standard sRGB JPEGs with high-contrast frosted badges so both dark and colorful transparent
   station logos look razor-sharp on iOS / iPadOS / macOS / tvOS in both Light and Dark mode.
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

WIDTH, HEIGHT = 640, 360

FONT_BOLD_CANDIDATES = [
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
    "/usr/share/fonts/truetype/noto/NotoSansCJK-Bold.ttc",
    "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc",
]
FONT_REG_CANDIDATES = [
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc",
    "/usr/share/fonts/truetype/noto/NotoSansCJK-Regular.ttc",
    "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc",
]

# Refined dark-mode Apple TV gradient palettes: (top_left_rgb, bottom_right_rgb, accent_rgb)
CCTV_PALETTE = ((38, 16, 28), (18, 20, 36), (229, 62, 62))
WEISHI_PALETTES = [
    ((18, 28, 56), (12, 16, 30), (59, 130, 246)),   # Sapphire
    ((22, 24, 58), (14, 15, 32), (129, 140, 248)),  # Indigo
    ((14, 38, 48), (11, 18, 28), (20, 184, 166)),   # Teal
    ((34, 20, 52), (16, 15, 30), (168, 85, 247)),   # Violet
    ((20, 34, 52), (13, 18, 30), (56, 189, 248)),   # Sky
    ((38, 24, 34), (16, 17, 30), (244, 114, 182)),  # Rose Slate
]


def channel_cover_id(name: str) -> str:
    h = 0x811C9DC5
    for b in name.encode("utf-8"):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"c_{h:08x}"


def load_font(candidates: List[str], size: int) -> ImageFont.FreeTypeFont:
    for path in candidates:
        if Path(path).exists():
            # Index 2 is SC in NotoSansCJK .ttc on Ubuntu; fallback to 0 if fewer faces
            for idx in (2, 0):
                try:
                    return ImageFont.truetype(path, size=size, index=idx)
                except Exception:
                    continue
    return ImageFont.load_default()


def make_gradient_bg(tl: Tuple[int, int, int], br: Tuple[int, int, int], accent: Tuple[int, int, int]) -> Image.Image:
    base = Image.new("RGB", (WIDTH, HEIGHT))
    px = base.load()
    for y in range(HEIGHT):
        ty = y / float(HEIGHT - 1)
        for x in range(WIDTH):
            tx = x / float(WIDTH - 1)
            t = 0.65 * ty + 0.35 * tx
            r = int(tl[0] + (br[0] - tl[0]) * t)
            g = int(tl[1] + (br[1] - tl[1]) * t)
            b = int(tl[2] + (br[2] - tl[2]) * t)
            px[x, y] = (r, g, b)

    # Add soft ambient accent glow at top-right
    glow = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    gdraw = ImageDraw.Draw(glow)
    gdraw.ellipse((WIDTH - 260, -140, WIDTH + 120, 220), fill=(accent[0], accent[1], accent[2], 62))
    gdraw.ellipse((-140, HEIGHT - 200, 220, HEIGHT + 140), fill=(accent[0], accent[1], accent[2], 34))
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


def logo_needs_light_badge(im: Image.Image) -> bool:
    """Detect if transparent PNG has dark ink that reads better on a light frosted badge."""
    pixels = list(im.get_flattened_data()) if hasattr(im, "get_flattened_data") else list(im.getdata())
    opaque = [p for p in pixels if p[3] > 60]
    if not opaque:
        return True
    avg_luma = sum(0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2] for p in opaque) / len(opaque)
    return avg_luma < 145


def render_cover(name: str, group: str, logo: Optional[Image.Image], out_path: Path) -> None:
    if group == "央视频道":
        tl, br, accent = CCTV_PALETTE
    else:
        idx = int(channel_cover_id(name)[2:], 16) % len(WEISHI_PALETTES)
        tl, br, accent = WEISHI_PALETTES[idx]

    canvas = make_gradient_bg(tl, br, accent)

    # Top-left translucent glass LIVE pill (drawn via alpha_composite so transparency blends properly)
    font_tag = load_font(FONT_BOLD_CANDIDATES, 18)
    pill_text = f"LIVE · {group}"
    tmp_draw = ImageDraw.Draw(canvas)
    tb = tmp_draw.textbbox((0, 0), pill_text, font=font_tag)
    pill_w = (tb[2] - tb[0]) + 44
    pill_h = 34
    px0, py0 = 28, 24

    pill_layer = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    pdraw = ImageDraw.Draw(pill_layer)
    pdraw.rounded_rectangle((px0, py0, px0 + pill_w, py0 + pill_h), radius=17, fill=(15, 23, 42, 145), outline=(255, 255, 255, 58), width=1)
    pdraw.ellipse((px0 + 13, py0 + 12, px0 + 23, py0 + 22), fill=(239, 68, 68, 255))
    pdraw.text((px0 + 31, py0 + 4), pill_text, font=font_tag, fill=(248, 250, 252, 245))
    canvas = Image.alpha_composite(canvas, pill_layer)

    if logo is not None:
        # Place logo in a crisp centered frosted card
        card_w, card_h = 410, 178
        cx0 = (WIDTH - card_w) // 2
        cy0 = 76
        if logo_needs_light_badge(logo):
            badge_fill = (244, 247, 252, 238)
            badge_outline = (255, 255, 255, 255)
        else:
            badge_fill = (255, 255, 255, 26)
            badge_outline = (255, 255, 255, 64)

        # Soft drop shadow behind badge
        shadow = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
        sdraw = ImageDraw.Draw(shadow)
        sdraw.rounded_rectangle((cx0, cy0 + 8, cx0 + card_w, cy0 + card_h + 8), radius=26, fill=(0, 0, 0, 95))
        shadow = shadow.filter(ImageFilter.GaussianBlur(radius=14))
        canvas = Image.alpha_composite(canvas, shadow)

        badge_layer = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
        bdraw = ImageDraw.Draw(badge_layer)
        bdraw.rounded_rectangle((cx0, cy0, cx0 + card_w, cy0 + card_h), radius=26, fill=badge_fill, outline=badge_outline, width=1)
        canvas = Image.alpha_composite(canvas, badge_layer)

        # Resize logo proportionally inside padded badge
        max_lw, max_lh = card_w - 64, card_h - 44
        scale = min(max_lw / float(logo.width), max_lh / float(logo.height))
        new_w = max(1, int(round(logo.width * scale)))
        new_h = max(1, int(round(logo.height * scale)))
        resized = logo.resize((new_w, new_h), Image.Resampling.LANCZOS)
        lx = cx0 + (card_w - new_w) // 2
        ly = cy0 + (card_h - new_h) // 2
        canvas.alpha_composite(resized, (lx, ly))
        draw = ImageDraw.Draw(canvas)

        # Channel name cleanly below badge
        title_size = 34 if len(name) <= 7 else (28 if len(name) <= 11 else 24)
        font_title = load_font(FONT_BOLD_CANDIDATES, title_size)
        nb = draw.textbbox((0, 0), name, font=font_title)
        nw = nb[2] - nb[0]
        draw.text(((WIDTH - nw) // 2, 276), name, font=font_title, fill=(248, 250, 252, 255))
    else:
        draw = ImageDraw.Draw(canvas)
        # Pure typographic poster fallback (zero broken/blank cards)
        title_size = 64 if len(name) <= 4 else (52 if len(name) <= 6 else (42 if len(name) <= 9 else 34))
        font_title = load_font(FONT_BOLD_CANDIDATES, title_size)
        nb = draw.textbbox((0, 0), name, font=font_title)
        nw = nb[2] - nb[0]
        nh = nb[3] - nb[1]
        draw.text(((WIDTH - nw) // 2, (HEIGHT - nh) // 2 - 14), name, font=font_title, fill=(248, 250, 252, 255))
        # Subtle accent underline bar
        bar_w = min(140, max(64, nw // 2))
        draw.rounded_rectangle(((WIDTH - bar_w) // 2, (HEIGHT + nh) // 2 + 12, (WIDTH + bar_w) // 2, (HEIGHT + nh) // 2 + 18), radius=3, fill=(accent[0], accent[1], accent[2], 235))

    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.convert("RGB").save(out_path, format="JPEG", quality=86, optimize=True)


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
    print(f"[INFO] Generating covers for {len(channels)} channels into {COVERS_DIR} ...")

    def process_one(pair: Tuple[str, str]) -> Tuple[str, str, bool]:
        name, group = pair
        cid = channel_cover_id(name)
        out_file = COVERS_DIR / f"{cid}.jpg"
        logo = fetch_station_logo(name)
        render_cover(name, group, logo, out_file)
        return name, cid, logo is not None

    with_logo = 0
    manifest: Dict[str, str] = {}
    with concurrent.futures.ThreadPoolExecutor(max_workers=12) as pool:
        for name, cid, has_logo in pool.map(process_one, channels):
            manifest[name] = f"{cid}.jpg"
            if has_logo:
                with_logo += 1

    # Also build clean fallback covers for generic channels in all.m3u / custom sources
    render_cover("卫视频道", "卫视频道", None, COVERS_DIR / "default_weishi.jpg")
    render_cover("央视频道", "央视频道", None, COVERS_DIR / "default_cctv.jpg")
    render_cover("电视直播", "电视直播", None, COVERS_DIR / "default_tv.jpg")

    (COVERS_DIR / "index.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    total_kb = sum(p.stat().st_size for p in COVERS_DIR.glob("*.jpg")) / 1024.0
    print(f"[DONE] Generated {len(channels)} channel covers ({with_logo} with real logos, {len(channels) - with_logo} typographic) + 3 defaults. Total size: {total_kb:.1f} KB")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
