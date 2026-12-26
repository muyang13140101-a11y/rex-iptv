#!/usr/bin/env python3
"""
Generate self-hosted, Apple-TV-grade JPEG covers in BOTH orientations for every CCTV &
satellite TV channel in dist/weishi-cctv.m3u:
  - c_<fnv1a8>.jpg : 640x360 (16:9 landscape) for backdropPath, widescreen cards, episode rows
  - p_<fnv1a8>.jpg : 400x600 (2:3 portrait with 9:16 center safe-zone) for posterPath / coverUrl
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
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
    "/usr/share/fonts/truetype/noto/NotoSansCJK-Bold.ttc",
    "/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc",
]

CCTV_PALETTE = ((42, 16, 28), (16, 19, 34), (229, 62, 62))
WEISHI_PALETTES = [
    ((18, 28, 56), (12, 16, 30), (59, 130, 246)),   # Sapphire
    ((22, 24, 58), (14, 15, 32), (129, 140, 248)),  # Indigo
    ((14, 38, 48), (11, 18, 28), (20, 184, 166)),   # Teal
    ((34, 20, 52), (16, 15, 30), (168, 85, 247)),   # Violet
    ((20, 34, 52), (13, 18, 30), (56, 189, 248)),   # Sky
    ((38, 24, 34), (16, 17, 30), (244, 114, 182)),  # Rose Slate
]


def channel_hash(name: str) -> str:
    h = 0x811C9DC5
    for b in name.encode("utf-8"):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"{h:08x}"


def load_font(candidates: List[str], size: int) -> ImageFont.FreeTypeFont:
    for path in candidates:
        if Path(path).exists():
            for idx in (2, 0):
                try:
                    return ImageFont.truetype(path, size=size, index=idx)
                except Exception:
                    continue
    return ImageFont.load_default()


def make_gradient_bg(w: int, h: int, tl: Tuple[int, int, int], br: Tuple[int, int, int], accent: Tuple[int, int, int]) -> Image.Image:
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
    gdraw.ellipse((int(w * 0.52), -int(h * 0.25), int(w * 1.2), int(h * 0.55)), fill=(accent[0], accent[1], accent[2], 64))
    gdraw.ellipse((-int(w * 0.25), int(h * 0.52), int(w * 0.45), int(h * 1.2)), fill=(accent[0], accent[1], accent[2], 36))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=60))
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
    """Only use a light badge when logo ink is genuinely dark; colorful/white logos shine on dark glass."""
    pixels = list(im.get_flattened_data()) if hasattr(im, "get_flattened_data") else list(im.getdata())
    opaque = [p for p in pixels if p[3] > 60]
    if not opaque:
        return True
    avg_luma = sum(0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2] for p in opaque) / len(opaque)
    bright_ratio = sum(1 for p in opaque if (0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]) > 210) / float(len(opaque))
    # If logo has substantial white lettering/highlights, dark glass looks far better
    if bright_ratio > 0.22:
        return False
    return avg_luma < 115


def get_palette(name: str, group: str) -> Tuple[Tuple[int, int, int], Tuple[int, int, int], Tuple[int, int, int]]:
    if group == "央视频道":
        return CCTV_PALETTE
    idx = int(channel_hash(name), 16) % len(WEISHI_PALETTES)
    return WEISHI_PALETTES[idx]


def draw_live_pill(canvas: Image.Image, text: str, x: int, y: int, font_size: int = 18) -> Image.Image:
    w, h = canvas.size
    font_tag = load_font(FONT_BOLD_CANDIDATES, font_size)
    tmp_draw = ImageDraw.Draw(canvas)
    tb = tmp_draw.textbbox((0, 0), text, font=font_tag)
    pill_w = (tb[2] - tb[0]) + 42
    pill_h = font_size + 16
    if x < 0:
        x = (w - pill_w) // 2

    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    pdraw = ImageDraw.Draw(layer)
    pdraw.rounded_rectangle((x, y, x + pill_w, y + pill_h), radius=pill_h // 2, fill=(15, 23, 42, 155), outline=(255, 255, 255, 62), width=1)
    dot_r = 5
    dot_cy = y + pill_h // 2
    pdraw.ellipse((x + 13, dot_cy - dot_r, x + 13 + dot_r * 2, dot_cy + dot_r), fill=(239, 68, 68, 255))
    pdraw.text((x + 30, y + 4), text, font=font_tag, fill=(248, 250, 252, 245))
    return Image.alpha_composite(canvas, layer)


def draw_logo_badge(canvas: Image.Image, logo: Image.Image, cx0: int, cy0: int, card_w: int, card_h: int, pad_x: int, pad_y: int) -> Image.Image:
    w, h = canvas.size
    if logo_needs_light_badge(logo):
        badge_fill = (244, 247, 252, 238)
        badge_outline = (255, 255, 255, 255)
    else:
        badge_fill = (255, 255, 255, 28)
        badge_outline = (255, 255, 255, 68)

    shadow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(shadow)
    sdraw.rounded_rectangle((cx0, cy0 + 8, cx0 + card_w, cy0 + card_h + 8), radius=26, fill=(0, 0, 0, 95))
    shadow = shadow.filter(ImageFilter.GaussianBlur(radius=14))
    canvas = Image.alpha_composite(canvas, shadow)

    badge_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    bdraw = ImageDraw.Draw(badge_layer)
    bdraw.rounded_rectangle((cx0, cy0, cx0 + card_w, cy0 + card_h), radius=26, fill=badge_fill, outline=badge_outline, width=1)
    canvas = Image.alpha_composite(canvas, badge_layer)

    max_lw, max_lh = card_w - pad_x * 2, card_h - pad_y * 2
    scale = min(max_lw / float(logo.width), max_lh / float(logo.height))
    new_w = max(1, int(round(logo.width * scale)))
    new_h = max(1, int(round(logo.height * scale)))
    resized = logo.resize((new_w, new_h), Image.Resampling.LANCZOS)
    lx = cx0 + (card_w - new_w) // 2
    ly = cy0 + (card_h - new_h) // 2
    canvas.alpha_composite(resized, (lx, ly))
    return canvas


def render_landscape(name: str, group: str, logo: Optional[Image.Image], out_path: Path) -> None:
    tl, br, accent = get_palette(name, group)
    canvas = make_gradient_bg(LAND_W, LAND_H, tl, br, accent)
    canvas = draw_live_pill(canvas, f"LIVE · {group}", 28, 24, font_size=18)

    if logo is not None:
        card_w, card_h = 410, 178
        canvas = draw_logo_badge(canvas, logo, (LAND_W - card_w) // 2, 76, card_w, card_h, pad_x=32, pad_y=22)
        draw = ImageDraw.Draw(canvas)
        title_size = 34 if len(name) <= 7 else (28 if len(name) <= 11 else 24)
        font_title = load_font(FONT_BOLD_CANDIDATES, title_size)
        nb = draw.textbbox((0, 0), name, font=font_title)
        draw.text(((LAND_W - (nb[2] - nb[0])) // 2, 276), name, font=font_title, fill=(248, 250, 252, 255))
    else:
        draw = ImageDraw.Draw(canvas)
        title_size = 64 if len(name) <= 4 else (52 if len(name) <= 6 else (42 if len(name) <= 9 else 34))
        font_title = load_font(FONT_BOLD_CANDIDATES, title_size)
        nb = draw.textbbox((0, 0), name, font=font_title)
        nw, nh = nb[2] - nb[0], nb[3] - nb[1]
        draw.text(((LAND_W - nw) // 2, (LAND_H - nh) // 2 - 14), name, font=font_title, fill=(248, 250, 252, 255))
        bar_w = min(140, max(64, nw // 2))
        draw.rounded_rectangle(((LAND_W - bar_w) // 2, (LAND_H + nh) // 2 + 12, (LAND_W + bar_w) // 2, (LAND_H + nh) // 2 + 18), radius=3, fill=(accent[0], accent[1], accent[2], 235))

    out_path.parent.mkdir(parents=True, exist_ok=True)
    canvas.convert("RGB").save(out_path, format="JPEG", quality=86, optimize=True)


def render_portrait(name: str, group: str, logo: Optional[Image.Image], out_path: Path) -> None:
    """
    Render 400x600 (2:3) vertical poster with all critical content inside the center 288px
    safe zone so both 2:3 and 9:16 portrait cards in Rex never clip any text or logo.
    """
    tl, br, accent = get_palette(name, group)
    canvas = make_gradient_bg(PORT_W, PORT_H, tl, br, accent)

    # Centered top LIVE pill (stays cleanly inside 9:16 safe area)
    canvas = draw_live_pill(canvas, f"LIVE · {group}", -1, 46, font_size=17)

    if logo is not None:
        # Centered square-ish frosted logo badge (284x214 inside 400x600 -> 58px side margins > 31px 9:16 crop)
        card_w, card_h = 284, 214
        cx0 = (PORT_W - card_w) // 2
        cy0 = 136
        canvas = draw_logo_badge(canvas, logo, cx0, cy0, card_w, card_h, pad_x=24, pad_y=26)
        draw = ImageDraw.Draw(canvas)

        # Channel name cleanly centered below badge
        title_size = 38 if len(name) <= 5 else (32 if len(name) <= 7 else (26 if len(name) <= 10 else 22))
        font_title = load_font(FONT_BOLD_CANDIDATES, title_size)
        nb = draw.textbbox((0, 0), name, font=font_title)
        nw = nb[2] - nb[0]
        draw.text(((PORT_W - nw) // 2, 392), name, font=font_title, fill=(248, 250, 252, 255))

        # Subtle accent divider + "同步高清直播" subtitle
        bar_w = 56
        draw.rounded_rectangle(((PORT_W - bar_w) // 2, 456, (PORT_W + bar_w) // 2, 461), radius=3, fill=(accent[0], accent[1], accent[2], 230))
        font_sub = load_font(FONT_BOLD_CANDIDATES, 18)
        sub_text = "同步直播 · 多线路"
        sb = draw.textbbox((0, 0), sub_text, font=font_sub)
        draw.text(((PORT_W - (sb[2] - sb[0])) // 2, 480), sub_text, font=font_sub, fill=(203, 213, 225, 225))
    else:
        draw = ImageDraw.Draw(canvas)
        # Centered typographic vertical badge (safe within 288px width)
        title_size = 46 if len(name) <= 4 else (38 if len(name) <= 6 else (30 if len(name) <= 9 else 24))
        font_title = load_font(FONT_BOLD_CANDIDATES, title_size)
        nb = draw.textbbox((0, 0), name, font=font_title)
        nw, nh = nb[2] - nb[0], nb[3] - nb[1]
        draw.text(((PORT_W - nw) // 2, 252 - nh // 2), name, font=font_title, fill=(248, 250, 252, 255))
        bar_w = 72
        draw.rounded_rectangle(((PORT_W - bar_w) // 2, 316, (PORT_W + bar_w) // 2, 322), radius=3, fill=(accent[0], accent[1], accent[2], 235))
        font_sub = load_font(FONT_BOLD_CANDIDATES, 19)
        sub_text = "同步直播 · 多线路"
        sb = draw.textbbox((0, 0), sub_text, font=font_sub)
        draw.text(((PORT_W - (sb[2] - sb[0])) // 2, 344), sub_text, font=font_sub, fill=(203, 213, 225, 225))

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
