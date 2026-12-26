#!/usr/bin/env python3
"""
Aggregate, normalize, deduplicate, and optionally probe public IPTV M3U/TXT playlists
for Rex IPTV module (Mainland China satellite TV + CCTV focus).

Pure Python 3 standard library — works in GitHub Actions and locally on macOS/Linux.
Usage:
  python3 scripts/sync_iptv.py                # Fast clean aggregation (safe on overseas CI)
  python3 scripts/sync_iptv.py --probe        # Real network probing & latency sort (run on Mac in China)
"""

from __future__ import annotations

import argparse
import concurrent.futures
import json
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timezone, timedelta
from pathlib import Path
from typing import Dict, List, Optional, Tuple

ROOT = Path(__file__).resolve().parent.parent
SOURCES_FILE = ROOT / "sources.json"
DEFAULT_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"

# Preferred display order for major Chinese satellite TV channels
WEISHI_ORDER = [
    "湖南卫视", "浙江卫视", "江苏卫视", "东方卫视", "北京卫视",
    "深圳卫视", "广东卫视", "安徽卫视", "山东卫视", "四川卫视",
    "湖北卫视", "河南卫视", "辽宁卫视", "天津卫视", "东南卫视",
    "黑龙江卫视", "江西卫视", "河北卫视", "重庆卫视", "贵州卫视",
    "陕西卫视", "云南卫视", "广西卫视", "吉林卫视", "山西卫视",
    "甘肃卫视", "海南卫视", "内蒙古卫视", "宁夏卫视", "青海卫视",
    "新疆卫视", "西藏卫视", "兵团卫视", "延边卫视", "三沙卫视",
    "厦门卫视", "海峡卫视", "大湾区卫视", "黄河卫视", "农林卫视",
    "康巴卫视", "安多卫视", "凤凰卫视中文台", "凤凰卫视资讯台", "凤凰卫视香港台",
]
WEISHI_RANK = {name: idx for idx, name in enumerate(WEISHI_ORDER)}

# Map common English / alias channel names (e.g. from iptv-org) to canonical Chinese names
ALIAS_MAP = {
    "beijing satellite tv": "北京卫视",
    "btv": "北京卫视",
    "brtv": "北京卫视",
    "dragon tv": "东方卫视",
    "shanghai dragon tv": "东方卫视",
    "hunan satellite tv": "湖南卫视",
    "hunan tv": "湖南卫视",
    "zhejiang satellite tv": "浙江卫视",
    "zhejiang tv": "浙江卫视",
    "jiangsu satellite tv": "江苏卫视",
    "jiangsu tv": "江苏卫视",
    "guangdong satellite tv": "广东卫视",
    "guangdong tv": "广东卫视",
    "shenzhen satellite tv": "深圳卫视",
    "shenzhen tv": "深圳卫视",
    "anhui satellite tv": "安徽卫视",
    "anhui tv": "安徽卫视",
    "shandong satellite tv": "山东卫视",
    "shandong tv": "山东卫视",
    "sichuan satellite tv": "四川卫视",
    "sichuan tv": "四川卫视",
    "hubei satellite tv": "湖北卫视",
    "hubei tv": "湖北卫视",
    "henan satellite tv": "河南卫视",
    "henan tv": "河南卫视",
    "liaoning satellite tv": "辽宁卫视",
    "tianjin satellite tv": "天津卫视",
    "southeast tv": "东南卫视",
    "fujian southeast tv": "东南卫视",
    "heilongjiang satellite tv": "黑龙江卫视",
    "jiangxi satellite tv": "江西卫视",
    "hebei satellite tv": "河北卫视",
    "chongqing satellite tv": "重庆卫视",
    "guizhou satellite tv": "贵州卫视",
    "shaanxi satellite tv": "陕西卫视",
    "yunnan satellite tv": "云南卫视",
    "guangxi satellite tv": "广西卫视",
    "jilin satellite tv": "吉林卫视",
    "shanxi satellite tv": "山西卫视",
    "gansu satellite tv": "甘肃卫视",
    "hainan satellite tv": "海南卫视",
    "inner mongolia satellite tv": "内蒙古卫视",
    "ningxia satellite tv": "宁夏卫视",
    "qinghai satellite tv": "青海卫视",
    "xinjiang satellite tv": "新疆卫视",
    "tibet satellite tv": "西藏卫视",
    "bingtuan satellite tv": "兵团卫视",
    "phoenix chinese": "凤凰卫视中文台",
    "phoenix infonews": "凤凰卫视资讯台",
    "凤凰中文": "凤凰卫视中文台",
    "凤凰资讯": "凤凰卫视资讯台",
    "凤凰香港": "凤凰卫视香港台",
    "凤凰卫视": "凤凰卫视中文台",
    "凤凰卫视台": "凤凰卫视中文台",
    "上海卫视": "东方卫视",
    "南方卫视": "大湾区卫视",
    "旅游卫视": "海南卫视",
    "炫动卡通": "哈哈炫动",
    "cgtn记录": "CGTN纪录",
    "cctvbilliards": "CCTV央视台球",
    "cctvculture of quality": "CCTV文化精品",
    "cctvgolf & tennis": "CCTV高尔夫网球",
    "cctvhealth": "CCTV卫生健康",
    "cctvnostalgia theater": "CCTV怀旧剧场",
    "cctvstorm football": "CCTV风云足球",
    "cctvstorm music": "CCTV风云音乐",
    "cctvstorm theater": "CCTV风云剧场",
    "cctvthe first theater": "CCTV第一剧场",
    "cctvweapon & technology": "CCTV兵器科技",
    "cctvwomen's fashion": "CCTV女性时尚",
    "cctvworld geography": "CCTV世界地理",
}

JUNK_NAME_PATTERNS = [
    re.compile(r"支持作者|更新说明|公告|公众号|微信|扫码|赞助|打赏|广告|失效|测试频道|通知|免责声明|izbds", re.I),
]

CCTV_NAME_RE = re.compile(r"^CCTV[\s\-_]*(\d+K|\d+\+?)(?!\d)", re.I)
IPV6_URL_RE = re.compile(r"^https?://\[[0-9a-fA-F:]+\]", re.I)
ATTR_RE = re.compile(r'([a-zA-Z0-9_-]+)="([^"]*)"')


def fetch_text(urls: List[str], timeout: int = 20) -> Tuple[str, str]:
    last_err = None
    for url in urls:
        for attempt in range(2):
            try:
                req = urllib.request.Request(url, headers={"User-Agent": DEFAULT_UA})
                with urllib.request.urlopen(req, timeout=timeout) as resp:
                    raw = resp.read(15 * 1024 * 1024)
                    return raw.decode("utf-8", errors="replace"), url
            except Exception as exc:
                last_err = exc
                time.sleep(0.5)
    raise RuntimeError(f"Failed all URLs {urls}: {last_err}")


def is_junk_entry(name: str, url: str) -> bool:
    if not name or not url:
        return True
    lower_url = url.lower()
    if not (lower_url.startswith("http://") or lower_url.startswith("https://")):
        return True
    if any(p.search(name) for p in JUNK_NAME_PATTERNS):
        return True
    # Filter static promo MP4s from obvious non-live hosts
    if ".mp4" in lower_url and ("bdstatic.com" in lower_url or "kwimgs.com" in lower_url or "upic/" in lower_url or "支持" in name or "公告" in name):
        return True
    return False


def normalize_channel_name(raw_name: str) -> str:
    name = (raw_name or "").strip()
    if not name:
        return ""
    # Strip trailing metadata tags like (1080p), [Geo-blocked], [Not 24/7], 【高清】
    name = re.sub(r"\[[^\]]*\]", "", name)
    name = re.sub(r"（[^）]*）", "", name)
    name = re.sub(r"\([^)]*(?:p|i|hd|sd|4k|8k|geo|backup|备用|高清|超清|标清|蓝光|流畅|测试)[^)]*\)", "", name, flags=re.I)
    name = re.sub(r"【[^】]*】", "", name)
    name = name.strip()

    # Check alias map before stripping English words
    alias_key = re.sub(r"\s+(hd|sd|fhd|uhd|4k|8k)$", "", name, flags=re.I).strip().lower()
    if alias_key in ALIAS_MAP:
        return ALIAS_MAP[alias_key]

    # Normalize CCTV numbered/4K/8K names (e.g. "CCTV-1 综合高清" -> "CCTV1", "CCTV-4K" -> "CCTV4K", "CCTV-5+" -> "CCTV5+")
    m_cctv = CCTV_NAME_RE.match(name)
    if m_cctv:
        num = m_cctv.group(1).upper()
        return f"CCTV{num}"

    # Remove trailing quality / resolution suffixes for Chinese channels
    name = re.sub(r"[\s\-_]*(?:超高清|超清|高清|标清|蓝光|流畅|极速|原画|备用\d*|线路\d*|测试\d*|FHD|UHD|HD|SD|1080P|720P|4K|8K)+$", "", name, flags=re.I)
    name = re.sub(r"[\s\-_]+$", "", name).strip()

    # Special cleanup for common CCTV text channels
    if name.startswith("CCTV-"):
        name = "CCTV" + name[5:]
    if name.startswith("CCTV "):
        name = "CCTV" + name[5:]

    if name.lower() in ALIAS_MAP:
        return ALIAS_MAP[name.lower()]
    if name in ALIAS_MAP:
        return ALIAS_MAP[name]

    return name


CCTV_PAY_NAMES = {
    "风云剧场", "第一剧场", "怀旧剧场", "国防军事", "兵器科技", "风云音乐",
    "风云足球", "世界地理", "文化精品", "电视指南", "央视台球", "高尔夫网球",
    "女性时尚", "卫生健康", "发现之旅", "老故事", "中学生", "央视高网",
}


def classify_group(name: str, raw_group: str) -> str:
    g = (raw_group or "").strip()
    # 1. Satellite TV strictly by channel name first (prevents "央视卫视" group from hijacking 卫视)
    if "卫视" in name or name in WEISHI_RANK:
        return "卫视频道"
    # 2. CCTV / CGTN strictly by channel name
    if re.match(r"^CCTV", name, re.I) or name.upper().startswith("CGTN") or name in CCTV_PAY_NAMES:
        return "央视频道"
    # 3. HK / Macau / Taiwan
    if any(k in g for k in ("港澳台", "香港", "台湾", "澳门")) or any(
        k in name for k in ("翡翠", "明珠", "无线", "TVB", "ViuTV", "中视", "华视", "台视", "民视", "东森", "中天", "三立", "纬来", "澳视", "港台")
    ):
        return "港澳台"
    # 4. Local provincial / municipal channels
    if any(k in g for k in ("地方", "省内", "北京", "上海", "广东", "湖南", "浙江", "江苏", "山东", "四川", "福建", "河北", "河南", "辽宁", "湖北", "陕西")):
        return "地方频道"
    return "其他频道"


def parse_playlist(text: str, source_id: str, source_priority: int) -> List[Dict]:
    lines = [line.strip() for line in text.splitlines()]
    items: List[Dict] = []

    is_m3u = any(line.startswith("#EXTM3U") or line.startswith("#EXTINF") for line in lines[:40])
    if is_m3u:
        pending_meta: Optional[Dict] = None
        pending_headers: Dict[str, str] = {}
        for line in lines:
            if not line:
                continue
            if line.startswith("#EXTINF"):
                attrs = dict(ATTR_RE.findall(line))
                comma_idx = line.rfind(",")
                display_name = line[comma_idx + 1:].strip() if comma_idx != -1 else ""
                raw_name = display_name or attrs.get("tvg-name", "")
                pending_headers = {}
                if attrs.get("http-user-agent"):
                    pending_headers["User-Agent"] = attrs["http-user-agent"]
                if attrs.get("http-referrer") or attrs.get("http-referer"):
                    pending_headers["Referer"] = attrs.get("http-referrer") or attrs.get("http-referer")
                pending_meta = {
                    "raw_name": raw_name,
                    "tvg_name": attrs.get("tvg-name", ""),
                    "tvg_id": attrs.get("tvg-id", ""),
                    "logo": attrs.get("tvg-logo", ""),
                    "group": attrs.get("group-title", ""),
                }
            elif line.startswith("#EXTVLCOPT:"):
                opt = line[len("#EXTVLCOPT:"):].strip()
                if opt.lower().startswith("http-user-agent="):
                    pending_headers["User-Agent"] = opt.split("=", 1)[1].strip()
                elif opt.lower().startswith("http-referrer=") or opt.lower().startswith("http-referer="):
                    pending_headers["Referer"] = opt.split("=", 1)[1].strip()
            elif line.startswith("#"):
                continue
            elif pending_meta is not None:
                url = line
                if not is_junk_entry(pending_meta["raw_name"], url):
                    canonical = normalize_channel_name(pending_meta["raw_name"])
                    if canonical:
                        items.append({
                            "name": canonical,
                            "raw_name": pending_meta["raw_name"],
                            "group": classify_group(canonical, pending_meta["group"]),
                            "logo": pending_meta["logo"],
                            "url": url,
                            "headers": dict(pending_headers),
                            "is_ipv6": bool(IPV6_URL_RE.match(url)),
                            "source_id": source_id,
                            "priority": source_priority,
                        })
                pending_meta = None
                pending_headers = {}
    else:
        # Domestic TXT format: Group,#genre# \n ChannelName,URL
        current_group = ""
        for line in lines:
            if not line or line.startswith("#"):
                continue
            if line.endswith(",#genre#"):
                current_group = line[:-len(",#genre#")].strip()
                continue
            if "," not in line:
                continue
            raw_name, url_part = line.split(",", 1)
            raw_name = raw_name.strip()
            for url in url_part.split("#"):
                url = url.strip()
                if "$" in url:
                    url = url.split("$", 1)[0].strip()
                if is_junk_entry(raw_name, url):
                    continue
                canonical = normalize_channel_name(raw_name)
                if canonical:
                    items.append({
                        "name": canonical,
                        "raw_name": raw_name,
                        "group": classify_group(canonical, current_group),
                        "logo": "",
                        "url": url,
                        "headers": {},
                        "is_ipv6": bool(IPV6_URL_RE.match(url)),
                        "source_id": source_id,
                        "priority": source_priority,
                    })
    return items


def line_sort_key(item: Dict) -> Tuple:
    url_lower = item["url"].lower()
    is_m3u8 = 0 if ".m3u8" in url_lower else 1
    is_https = 0 if url_lower.startswith("https://") else 1
    is_ipv6 = 1 if item["is_ipv6"] else 0
    height = int(item.get("probe_height", 0) or 0)
    bw = int(item.get("probe_bw", 0) or 0)
    # Prefer verified HD (>=720p) or high bitrate (>=1800kbps), then low latency
    hd_tier = 0 if (height >= 1080 or bw >= 3000) else (1 if (height >= 720 or bw >= 1800) else (2 if height == 0 else 3))
    probe_ms = item.get("probe_ms", 999999)
    return (is_ipv6, hd_tier, -height, -bw, probe_ms, is_m3u8, item["priority"], is_https)


def channel_sort_key(group: str, name: str) -> Tuple:
    group_order = {"卫视频道": 0, "央视频道": 1, "港澳台": 2, "地方频道": 3, "其他频道": 4}
    g_rank = group_order.get(group, 9)
    if group == "卫视频道":
        return (g_rank, WEISHI_RANK.get(name, 999), name)
    if group == "央视频道":
        m = re.match(r"^CCTV(\d+)(\+?)$", name, re.I)
        if m:
            return (g_rank, 0, int(m.group(1)), 1 if m.group(2) else 0, name)
        if name.upper() == "CCTV4K":
            return (g_rank, 1, 4, 0, name)
        if name.upper() == "CCTV8K":
            return (g_rank, 1, 8, 0, name)
        if name.upper().startswith("CGTN"):
            return (g_rank, 2, 0, 0, name)
        return (g_rank, 3, 0, 0, name)
    return (g_rank, 0, name)


def probe_url(item: Dict, timeout: float = 4.0) -> Optional[Dict]:
    import ssl
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    headers = {"User-Agent": item["headers"].get("User-Agent") or "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15"}
    if item["headers"].get("Referer"):
        headers["Referer"] = item["headers"]["Referer"]
    start = time.monotonic()
    try:
        req = urllib.request.Request(item["url"], headers=headers)
        with urllib.request.urlopen(req, timeout=timeout, context=ctx) as resp:
            if not (200 <= resp.status < 400):
                return None
            raw = resp.read(16384)
            ms = round((time.monotonic() - start) * 1000, 1)
            ct = (resp.headers.get("Content-Type") or "").lower()
            text = raw.decode("utf-8", errors="replace")
            if "#EXTM3U" in text:
                height = 0
                bw = 0
                for m in re.finditer(r"RESOLUTION=(\d+)x(\d+)", text):
                    height = max(height, int(m.group(2)))
                for m in re.finditer(r"BANDWIDTH=(\d+)", text):
                    bw = max(bw, int(m.group(1)) // 1000)
                return {"ms": ms, "height": height, "bw": bw}
            if any(k in ct for k in ("video/mp2t", "video/x-flv", "video/mpeg", "application/vnd.apple.mpegurl", "application/x-mpegurl")):
                return {"ms": ms, "height": 0, "bw": 0}
    except Exception:
        return None
    return None


def channel_cover_id(name: str) -> str:
    h = 0x811C9DC5
    for b in name.encode("utf-8"):
        h ^= b
        h = (h * 0x01000193) & 0xFFFFFFFF
    return f"c_{h:08x}"


def pick_logo(name: str, group: str, existing_logos: List[str], logo_base: str) -> str:
    covers_dir = ROOT / "dist" / "covers"
    cid = channel_cover_id(name)
    if (covers_dir / f"{cid}.jpg").exists():
        return f"{logo_base.rstrip('/')}/{cid}.jpg"
    if group == "卫视频道":
        return f"{logo_base.rstrip('/')}/default_weishi.jpg"
    if group == "央视频道":
        return f"{logo_base.rstrip('/')}/default_cctv.jpg"
    for logo in existing_logos:
        if logo and logo.startswith("http") and "fanmingming.cn" not in logo:
            return logo
    return f"{logo_base.rstrip('/')}/default_tv.jpg"


def write_m3u(path: Path, channels: List[Tuple[str, str, str, List[Dict]]], epg_url: str) -> None:
    out_lines = [f'#EXTM3U x-tvg-url="{epg_url}"']
    for group, name, logo, lines in channels:
        for idx, item in enumerate(lines, start=1):
            attrs = [
                f'tvg-id="{name}"',
                f'tvg-name="{name}"',
            ]
            if logo:
                attrs.append(f'tvg-logo="{logo}"')
            if item["headers"].get("User-Agent"):
                ua = item["headers"]["User-Agent"].replace('"', "")
                attrs.append(f'http-user-agent="{ua}"')
            if item["headers"].get("Referer"):
                ref = item["headers"]["Referer"].replace('"', "")
                attrs.append(f'http-referrer="{ref}"')
            attrs.append(f'group-title="{group}"')
            # Add source tag as comment-safe display title (kept clean so players group by tvg-name)
            out_lines.append(f'#EXTINF:-1 {" ".join(attrs)},{name}')
            out_lines.append(item["url"])
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(out_lines) + "\n", encoding="utf-8")


def main() -> int:
    parser = argparse.ArgumentParser(description="Aggregate and normalize IPTV playlists for Rex.")
    parser.add_argument("--probe", action="store_true", help="Probe stream reachability from current network (recommended on Mac in China)")
    parser.add_argument("--probe-timeout", type=float, default=4.0, help="Per-stream probe timeout in seconds")
    parser.add_argument("--ipv4-only", action="store_true", help="Exclude IPv6 stream URLs from output")
    args = parser.parse_args()

    cfg = json.loads(SOURCES_FILE.read_text(encoding="utf-8"))
    max_lines = int(cfg.get("maxLinesPerChannel", 8))
    epg_url = cfg.get("epgUrl", "https://live.fanmingming.cn/e.xml")
    logo_base = cfg.get("logoBaseUrl", "https://live.fanmingming.cn/tv")
    out_dir = ROOT / cfg.get("outputDir", "dist")

    all_items: List[Dict] = []
    source_stats: List[Dict] = []

    for src in cfg["sources"]:
        sid = src["id"]
        priority = int(src.get("priority", 10))
        try:
            text, used_url = fetch_text(src["urls"])
            parsed = parse_playlist(text, sid, priority)
            all_items.extend(parsed)
            source_stats.append({"id": sid, "ok": True, "url": used_url, "entries": len(parsed)})
            print(f"[OK] {sid}: {len(parsed)} entries from {used_url}")
        except Exception as exc:
            source_stats.append({"id": sid, "ok": False, "error": str(exc)})
            print(f"[WARN] {sid}: {exc}", file=sys.stderr)

    if not all_items:
        print("[ERROR] No entries fetched from any upstream source.", file=sys.stderr)
        return 1

    if args.ipv4_only:
        all_items = [it for it in all_items if not it["is_ipv6"]]

    # Group by (group, canonical name) and deduplicate URLs
    grouped: Dict[str, Dict] = {}
    for item in all_items:
        name = item["name"]
        group = item["group"]
        if name not in grouped:
            grouped[name] = {
                "name": name,
                "group": group,
                "logos": [],
                "urls": {},
            }
        else:
            # Prefer 卫视频道 / 央视频道 over generic groups if multiple sources disagree
            cur_g = grouped[name]["group"]
            if cur_g in ("其他频道", "地方频道") and group in ("卫视频道", "央视频道", "港澳台"):
                grouped[name]["group"] = group

        if item["logo"]:
            grouped[name]["logos"].append(item["logo"])

        url = item["url"]
        prev = grouped[name]["urls"].get(url)
        if prev is None or item["priority"] < prev["priority"]:
            # Merge headers if previous had them
            if prev and prev["headers"] and not item["headers"]:
                item["headers"] = prev["headers"]
            grouped[name]["urls"][url] = item

    # Optional real network probing (best run locally in Mainland China)
    if args.probe:
        probe_targets = [
            it for ch in grouped.values()
            if ch["group"] in ("卫视频道", "央视频道")
            for it in ch["urls"].values()
        ]
        print(f"[INFO] Probing {len(probe_targets)} unique 卫视+央视 streams (timeout={args.probe_timeout}s)...")
        with concurrent.futures.ThreadPoolExecutor(max_workers=40) as pool:
            future_map = {pool.submit(probe_url, it, args.probe_timeout): it for it in probe_targets}
            for fut in concurrent.futures.as_completed(future_map):
                it = future_map[fut]
                info = fut.result()
                if info is not None:
                    it["probe_ms"] = info["ms"]
                    it["probe_height"] = info["height"]
                    it["probe_bw"] = info["bw"]
                else:
                    it["probe_dead"] = True

    sorted_channels: List[Tuple[str, str, str, List[Dict]]] = []
    for name, data in grouped.items():
        lines = list(data["urls"].values())
        if args.probe:
            lines = [it for it in lines if not it.get("probe_dead")]
        if not lines:
            continue
        lines.sort(key=line_sort_key)
        lines = lines[:max_lines]
        logo = pick_logo(name, data["group"], data["logos"], logo_base)
        sorted_channels.append((data["group"], name, logo, lines))

    sorted_channels.sort(key=lambda c: channel_sort_key(c[0], c[1]))

    weishi_cctv = [c for c in sorted_channels if c[0] in ("卫视频道", "央视频道")]

    write_m3u(out_dir / "weishi-cctv.m3u", weishi_cctv, epg_url)
    write_m3u(out_dir / "all.m3u", sorted_channels, epg_url)

    cst = timezone(timedelta(hours=8))
    meta = {
        "updatedAt": datetime.now(cst).strftime("%Y-%m-%d %H:%M:%S +08:00"),
        "probed": bool(args.probe),
        "weishiCount": sum(1 for c in sorted_channels if c[0] == "卫视频道"),
        "cctvCount": sum(1 for c in sorted_channels if c[0] == "央视频道"),
        "totalChannels": len(sorted_channels),
        "weishiCctvLines": sum(len(c[3]) for c in weishi_cctv),
        "totalLines": sum(len(c[3]) for c in sorted_channels),
        "sources": source_stats,
    }
    (out_dir / "meta.json").write_text(json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(
        f"[DONE] weishi={meta['weishiCount']} cctv={meta['cctvCount']} "
        f"totalChannels={meta['totalChannels']} weishiCctvLines={meta['weishiCctvLines']} totalLines={meta['totalLines']}"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
