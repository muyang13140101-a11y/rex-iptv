#!/usr/bin/env python3
"""
Generate minimalist frameless covers (portrait 400x600 & landscape 640x360) for
all 12 mainstream film & TV awards under dist/awards/covers/.
Zero boxes, borders, or badges — clean gradient + crisp typography only.
"""

from __future__ import annotations

from pathlib import Path
from typing import List, Tuple

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "dist" / "awards" / "covers"

FONT_BOLD_CANDIDATES = [
    "C:/Windows/Fonts/msyhbd.ttc",
    "C:/Windows/Fonts/Dengb.ttf",
    "C:/Windows/Fonts/simhei.ttf",
    "/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc",
    "/usr/share/fonts/truetype/noto/NotoSansCJK-Bold.ttc",
]
FONT_EN_CANDIDATES = [
    "C:/Windows/Fonts/segoeui.ttf",
    "C:/Windows/Fonts/arial.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
]

AWARD_STYLES = [
    ("oscars",         "奥斯卡金像奖",   "ACADEMY AWARDS",       (46, 34, 14), (16, 14, 12), (218, 175, 78)),
    ("emmy",           "艾美奖",         "EMMY AWARDS",          (42, 32, 16), (14, 15, 22), (214, 168, 72)),
    ("bafta",          "英国学院奖",     "BAFTA",                (20, 26, 48), (12, 14, 22), (186, 152, 86)),
    ("golden_globe",   "金球奖",         "GOLDEN GLOBE",         (48, 30, 14), (16, 14, 18), (224, 176, 84)),
    ("cannes",         "戛纳电影节",     "FESTIVAL DE CANNES",   (44, 22, 22), (15, 13, 18), (212, 165, 78)),
    ("venice",         "威尼斯电影节",   "LA BIENNALE",          (38, 18, 28), (14, 13, 20), (206, 160, 82)),
    ("berlin",         "柏林电影节",     "BERLINALE",            (28, 22, 38), (13, 13, 18), (210, 168, 92)),
    ("golden_horse",   "金马奖",         "GOLDEN HORSE",         (46, 24, 16), (16, 13, 16), (222, 172, 74)),
    ("hkfa",           "香港金像奖",     "HKFA",                 (40, 20, 24), (14, 13, 20), (216, 166, 82)),
    ("golden_rooster", "中国金鸡奖",     "GOLDEN ROOSTER",       (48, 18, 18), (16, 12, 14), (224, 168, 76)),
    ("critics_choice", "评论家选择奖",   "CRITICS CHOICE",       (18, 30, 46), (12, 15, 24), (96, 165, 250)),
    ("sag",            "演员工会奖",     "SAG AWARDS",           (22, 28, 42), (12, 14, 20), (192, 164, 108)),
]


def load_font(candidates: List[str], size: int) -> ImageFont.FreeTypeFont:
    for p in candidates:
        if Path(p).exists():
            idxs = (0, 2) if p.lower().endswith(".ttc") else (0,)
            for i in idxs:
                try:
                    return ImageFont.truetype(p, size=size, index=i)
                except Exception:
                    continue
    return ImageFont.load_default()


def make_bg(w: int, h: int, tl: Tuple[int, int, int], br: Tuple[int, int, int], accent: Tuple[int, int, int]) -> Image.Image:
    base = Image.new("RGB", (w, h))
    px = base.load()
    for y in range(h):
        ty = y / float(h - 1)
        for x in range(w):
            tx = x / float(w - 1)
            t = 0.68 * ty + 0.32 * tx
            px[x, y] = (
                int(tl[0] + (br[0] - tl[0]) * t),
                int(tl[1] + (br[1] - tl[1]) * t),
                int(tl[2] + (br[2] - tl[2]) * t),
            )
    glow = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    g = ImageDraw.Draw(glow)
    g.ellipse((int(w * 0.35), -int(h * 0.2), int(w * 1.15), int(h * 0.55)), fill=(accent[0], accent[1], accent[2], 62))
    g.ellipse((-int(w * 0.25), int(h * 0.5), int(w * 0.45), int(h * 1.15)), fill=(accent[0], accent[1], accent[2], 28))
    glow = glow.filter(ImageFilter.GaussianBlur(radius=68))
    return Image.alpha_composite(base.convert("RGBA"), glow)


def draw_centered_text(canvas: Image.Image, text: str, y: int, font: ImageFont.FreeTypeFont, color: Tuple[int, int, int, int]) -> int:
    w, _ = canvas.size
    draw = ImageDraw.Draw(canvas)
    tb = draw.textbbox((0, 0), text, font=font)
    tw, th = tb[2] - tb[0], tb[3] - tb[1]
    tx = (w - tw) // 2 - tb[0]
    ty = y - tb[1]
    draw.text((tx, ty), text, font=font, fill=color)
    return y + th


def render_one(aid: str, title: str, en: str, tl, br, accent) -> None:
    # Portrait 400x600 (2:3 with 9:16 safe center)
    pc = make_bg(400, 600, tl, br, accent)
    f_zh = load_font(FONT_BOLD_CANDIDATES, 40 if len(title) <= 5 else 34)
    f_en = load_font(FONT_EN_CANDIDATES, 15)
    y_end = draw_centered_text(pc, title, 232, f_zh, (248, 250, 252, 248))
    draw_centered_text(pc, en, y_end + 18, f_en, (accent[0], accent[1], accent[2], 220))
    pc.convert("RGB").save(OUT_DIR / f"p_{aid}.jpg", format="JPEG", quality=88, optimize=True)

    # Landscape 640x360 (16:9)
    lc = make_bg(640, 360, tl, br, accent)
    f_zh_l = load_font(FONT_BOLD_CANDIDATES, 52 if len(title) <= 5 else 44)
    f_en_l = load_font(FONT_EN_CANDIDATES, 17)
    y_end_l = draw_centered_text(lc, title, 134, f_zh_l, (248, 250, 252, 248))
    draw_centered_text(lc, en, y_end_l + 20, f_en_l, (accent[0], accent[1], accent[2], 220))
    lc.convert("RGB").save(OUT_DIR / f"c_{aid}.jpg", format="JPEG", quality=88, optimize=True)


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    for row in AWARD_STYLES:
        render_one(*row)
    print(f"[DONE] Generated {len(AWARD_STYLES) * 2} award covers in {OUT_DIR}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
