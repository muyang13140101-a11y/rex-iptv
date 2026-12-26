#!/usr/bin/env python3
"""
Fetch all-year, non-acting film & TV award winners with TMDB IDs from Wikidata SPARQL
and write compact split JSON files to dist/awards/ for rex-awards.js.

Covers 7 mainstream award bodies:
  - oscars       (奥斯卡金像奖)
  - emmy         (黄金时段艾美奖)
  - bafta        (英国学院奖 BAFTA · 电影/电视)
  - golden_globe (金球奖)
  - cannes       (戛纳电影节)
  - venice       (威尼斯电影节)
  - berlin       (柏林电影节)

Pure Python 3 standard library.
"""

from __future__ import annotations

import json
import sys
import time
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Dict, List, Tuple

ROOT = Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "dist" / "awards"
ENDPOINT = "https://query.wikidata.org/sparql"
UA = "rex-awards-builder/1.0 (https://github.com/muyang13140101-a11y/rex-iptv)"

AWARD_DEFS: List[Dict] = [
    {
        "id": "oscars",
        "name": "奥斯卡金像奖",
        "short": "奥斯卡",
        "categories": [
            ("best_picture", "最佳影片", "Q102427", "movie"),
            ("best_director", "最佳导演", "Q103360", "movie"),
            ("original_screenplay", "最佳原创剧本", "Q41417", "movie"),
            ("adapted_screenplay", "最佳改编剧本", "Q107258", "movie"),
            ("international", "最佳国际影片", "Q105304", "movie"),
            ("animated", "最佳动画长片", "Q106800", "movie"),
            ("documentary", "最佳纪录长片", "Q111332", "movie"),
            ("cinematography", "最佳摄影", "Q131520", "movie"),
            ("editing", "最佳剪辑", "Q281939", "movie"),
            ("production_design", "最佳艺术指导", "Q277751", "movie"),
            ("costume", "最佳服装设计", "Q277536", "movie"),
            ("makeup", "最佳化妆发型", "Q487136", "movie"),
            ("score", "最佳原创配乐", "Q488651", "movie"),
            ("vfx", "最佳视觉效果", "Q393686", "movie"),
            ("sound", "最佳音效", "Q830079", "movie"),
        ],
    },
    {
        "id": "emmy",
        "name": "艾美奖",
        "short": "艾美奖",
        "categories": [
            ("drama", "最佳剧情剧集", "Q989438", "tv"),
            ("comedy", "最佳喜剧剧集", "Q2110156", "tv"),
            ("limited", "最佳限定剧", "Q20714679", "tv"),
            ("tv_movie", "最佳电视电影", "Q7243506", "movie"),
            ("directing_drama", "剧情剧最佳导演", "Q583972", "tv"),
            ("directing_comedy", "喜剧剧最佳导演", "Q1277961", "tv"),
            ("directing_limited", "限定剧最佳导演", "Q3403229", "tv"),
            ("writing_drama", "剧情剧最佳编剧", "Q3123491", "tv"),
            ("writing_comedy", "喜剧剧最佳编剧", "Q3045762", "tv"),
            ("writing_limited", "限定剧最佳编剧", "Q3403230", "tv"),
        ],
    },
    {
        "id": "bafta",
        "name": "英国学院奖",
        "short": "英国学院奖",
        "categories": [
            ("best_film", "最佳影片", "Q139184", "movie"),
            ("british_film", "最佳英国电影", "Q2663714", "movie"),
            ("non_english", "最佳非英语片", "Q2925687", "movie"),
            ("director", "最佳导演", "Q787131", "movie"),
            ("original_screenplay", "最佳原创剧本", "Q41375", "movie"),
            ("adapted_screenplay", "最佳改编剧本", "Q739694", "movie"),
            ("animated", "最佳动画片", "Q240201", "movie"),
            ("documentary", "最佳纪录片", "Q511553", "movie"),
            ("cinematography", "最佳摄影", "Q778870", "movie"),
            ("editing", "最佳剪辑", "Q787145", "movie"),
            ("music", "最佳原创音乐", "Q787098", "movie"),
            ("vfx", "最佳视觉效果", "Q787127", "movie"),
            ("tv_drama", "电视最佳剧情剧", "Q2925698", "tv"),
            ("tv_mini", "电视最佳迷你剧", "Q96373984", "tv"),
            ("tv_comedy", "电视最佳喜剧", "Q4969377", "tv"),
            ("tv_international", "电视最佳国际剧", "Q16985329", "tv"),
        ],
    },
    {
        "id": "golden_globe",
        "name": "金球奖",
        "short": "金球奖",
        "categories": [
            ("drama_film", "最佳剧情片", "Q1011509", "movie"),
            ("comedy_film", "最佳音乐喜剧片", "Q670282", "movie"),
            ("director", "最佳导演", "Q586356", "movie"),
            ("screenplay", "最佳剧本", "Q849124", "movie"),
            ("foreign", "最佳外语片", "Q387380", "movie"),
            ("animated", "最佳动画片", "Q878902", "movie"),
            ("score", "最佳原创配乐", "Q1422140", "movie"),
            ("tv_drama", "最佳剧情剧集", "Q1255198", "tv"),
            ("tv_comedy", "最佳音乐喜剧剧", "Q596294", "tv"),
            ("tv_limited", "最佳限定剧", "Q265435", "tv"),
        ],
    },
    {
        "id": "cannes",
        "name": "戛纳电影节",
        "short": "戛纳",
        "categories": [
            ("palme", "金棕榈奖", "Q179808", "movie"),
            ("grand_prix", "评审团大奖", "Q844804", "movie"),
            ("jury_prize", "评审团奖", "Q164200", "movie"),
            ("best_director", "最佳导演", "Q510175", "movie"),
            ("best_screenplay", "最佳编剧", "Q978420", "movie"),
            ("camera_dor", "金摄影机奖", "Q775091", "movie"),
            ("un_certain_regard", "一种关注大奖", "Q1071326", "movie"),
        ],
    },
    {
        "id": "venice",
        "name": "威尼斯电影节",
        "short": "威尼斯",
        "categories": [
            ("golden_lion", "金狮奖", "Q209459", "movie"),
            ("grand_jury", "评审团大奖银狮", "Q944480", "movie"),
            ("best_director", "最佳导演银狮", "Q1337827", "movie"),
            ("special_jury", "评审团特别奖", "Q20001886", "movie"),
        ],
    },
    {
        "id": "berlin",
        "name": "柏林电影节",
        "short": "柏林",
        "categories": [
            ("golden_bear", "金熊奖", "Q154590", "movie"),
            ("grand_jury", "评审团大奖银熊", "Q664212", "movie"),
            ("jury_prize", "评审团奖银熊", "Q105786956", "movie"),
            ("best_director", "最佳导演银熊", "Q706031", "movie"),
            ("screenplay", "最佳剧本银熊", "Q2285851", "movie"),
            ("documentary", "最佳纪录片", "Q28799939", "movie"),
        ],
    },
    {
        "id": "golden_horse",
        "name": "金马奖",
        "short": "金马奖",
        "categories": [
            ("best_feature", "最佳剧情片", "Q5579574", "movie"),
            ("director", "最佳导演", "Q17500987", "movie"),
            ("original_screenplay", "最佳原创剧本", "Q17500982", "movie"),
            ("adapted_screenplay", "最佳改编剧本", "Q17500990", "movie"),
            ("cinematography", "最佳摄影", "Q17500988", "movie"),
            ("editing", "最佳剪辑", "Q17500976", "movie"),
            ("vfx", "最佳视觉效果", "Q17500611", "movie"),
            ("art_direction", "最佳美术设计", "Q17500606", "movie"),
            ("score", "最佳原创电影音乐", "Q17500980", "movie"),
            ("animated", "最佳动画长片", "Q20062574", "movie"),
            ("documentary", "最佳纪录片", "Q20062575", "movie"),
        ],
    },
    {
        "id": "hkfa",
        "name": "香港电影金像奖",
        "short": "金像奖",
        "categories": [
            ("best_film", "最佳电影", "Q4722629", "movie"),
            ("director", "最佳导演", "Q5894560", "movie"),
            ("screenplay", "最佳编剧", "Q3140055", "movie"),
            ("cinematography", "最佳摄影", "Q5894548", "movie"),
            ("editing", "最佳剪辑", "Q30593627", "movie"),
            ("art_direction", "最佳美术指导", "Q30593628", "movie"),
            ("score", "最佳原创电影音乐", "Q30593633", "movie"),
            ("vfx", "最佳视觉效果", "Q30593635", "movie"),
            ("action", "最佳动作设计", "Q16056339", "movie"),
        ],
    },
    {
        "id": "golden_rooster",
        "name": "中国电影金鸡奖",
        "short": "金鸡奖",
        "categories": [
            ("best_picture", "最佳故事片", "Q5579757", "movie"),
            ("director", "最佳导演", "Q5579756", "movie"),
            ("screenplay", "最佳编剧", "Q5579760", "movie"),
            ("animated", "最佳美术片", "Q5579755", "movie"),
        ],
    },
    {
        "id": "critics_choice",
        "name": "评论家选择奖",
        "short": "评论家选择",
        "categories": [
            ("best_picture", "最佳影片", "Q922299", "movie"),
            ("director", "最佳导演", "Q922263", "movie"),
            ("original_screenplay", "最佳原创剧本", "Q922379", "movie"),
            ("adapted_screenplay", "最佳改编剧本", "Q109875823", "movie"),
            ("foreign", "最佳外语片", "Q828289", "movie"),
            ("animated", "最佳动画片", "Q922357", "movie"),
            ("cinematography", "最佳摄影", "Q3209190", "movie"),
            ("editing", "最佳剪辑", "Q3275695", "movie"),
            ("score", "最佳配乐", "Q922326", "movie"),
            ("vfx", "最佳视觉效果", "Q16847061", "movie"),
            ("tv_drama", "最佳剧情剧集", "Q3002949", "tv"),
            ("tv_comedy", "最佳喜剧剧集", "Q3002948", "tv"),
            ("tv_limited", "最佳限定剧/电视电影", "Q3002947", "tv"),
        ],
    },
    {
        "id": "sag",
        "name": "演员工会奖",
        "short": "演员工会奖",
        "categories": [
            ("cast_film", "电影最佳群像", "Q518675", "movie"),
            ("cast_drama", "剧情剧最佳群像", "Q2530270", "tv"),
            ("cast_comedy", "喜剧剧最佳群像", "Q2529789", "tv"),
        ],
    },
]


def run_sparql(query: str, retries: int = 3) -> Dict:
    url = ENDPOINT + "?format=json&query=" + urllib.parse.quote(query)
    last_err = None
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=60) as resp:
                return json.loads(resp.read().decode("utf-8"))
        except Exception as exc:
            last_err = exc
            time.sleep(2.0 * (attempt + 1))
    raise RuntimeError(f"SPARQL query failed: {last_err}")


def fetch_award_records(award_def: Dict) -> List[Dict]:
    cats = award_def["categories"]
    cat_by_qid: Dict[str, Tuple[str, str, str]] = {}
    for cid, cn, qid, default_mtype in cats:
        cat_by_qid[qid] = (cid, cn, default_mtype)

    values = " ".join(f"wd:{qid}" for _, _, qid, _ in cats)
    query = f"""
SELECT DISTINCT ?award ?item ?itemLabel ?year ?pubYear ?tmdbM ?tmdbT WHERE {{
  VALUES ?award {{ {values} }}
  {{
    ?item p:P166 ?stmt .
    ?stmt ps:P166 ?award .
    OPTIONAL {{ ?stmt pq:P585 ?t . }}
  }}
  UNION
  {{
    ?item p:P166 ?stmt .
    ?stmt ps:P166 ?award .
    ?stmt pq:P1686 ?work .
    OPTIONAL {{ ?stmt pq:P585 ?t . }}
    FILTER(?item != ?work)
  }}
  FILTER NOT EXISTS {{ ?item wdt:P31 wd:Q5 . }}
  OPTIONAL {{ ?item wdt:P4947 ?tmdbM . }}
  OPTIONAL {{ ?item wdt:P4983 ?tmdbT . }}
  FILTER(BOUND(?tmdbM) || BOUND(?tmdbT))
  OPTIONAL {{ ?item wdt:P577 ?pub . }}
  OPTIONAL {{ ?item wdt:P580 ?start . }}
  BIND(YEAR(?t) AS ?year)
  BIND(COALESCE(YEAR(?pub), YEAR(?start)) AS ?pubYear)
  SERVICE wikibase:label {{ bd:serviceParam wikibase:language "zh-hans,zh-cn,zh,en". }}
}}
ORDER BY DESC(?year) DESC(?pubYear)
"""
    # Simpler & faster query: only direct P166 on works with TMDB IDs (no union needed for 1st pass)
    simple_query = f"""
SELECT DISTINCT ?award ?item ?itemLabel ?year ?pubYear ?tmdbM ?tmdbT WHERE {{
  VALUES ?award {{ {values} }}
  ?item p:P166 ?stmt .
  ?stmt ps:P166 ?award .
  FILTER NOT EXISTS {{ ?item wdt:P31 wd:Q5 . }}
  OPTIONAL {{ ?item wdt:P4947 ?tmdbM . }}
  OPTIONAL {{ ?item wdt:P4983 ?tmdbT . }}
  FILTER(BOUND(?tmdbM) || BOUND(?tmdbT))
  OPTIONAL {{ ?stmt pq:P585 ?t . }}
  OPTIONAL {{ ?item wdt:P577 ?pub . }}
  OPTIONAL {{ ?item wdt:P580 ?start . }}
  BIND(YEAR(?t) AS ?year)
  BIND(COALESCE(YEAR(?pub), YEAR(?start)) AS ?pubYear)
  SERVICE wikibase:label {{ bd:serviceParam wikibase:language "zh-hans,zh-cn,zh,en". }}
}}
ORDER BY DESC(?year) DESC(?pubYear)
"""
    data = run_sparql(simple_query)
    seen = set()
    records: List[Dict] = []

    for b in data.get("results", {}).get("bindings", []):
        qid = b["award"]["value"].rsplit("/", 1)[-1]
        if qid not in cat_by_qid:
            continue
        cid, cn, default_mtype = cat_by_qid[qid]

        tmdb_m = b.get("tmdbM", {}).get("value")
        tmdb_t = b.get("tmdbT", {}).get("value")
        if default_mtype == "tv" and tmdb_t:
            mtype, tmdb_id = "tv", tmdb_t
        elif default_mtype == "movie" and tmdb_m:
            mtype, tmdb_id = "movie", tmdb_m
        elif tmdb_m:
            mtype, tmdb_id = "movie", tmdb_m
        elif tmdb_t:
            mtype, tmdb_id = "tv", tmdb_t
        else:
            continue

        if not str(tmdb_id).isdigit():
            continue
        tmdb_id_int = int(tmdb_id)

        y_raw = b.get("year", {}).get("value") or b.get("pubYear", {}).get("value")
        if not y_raw or not str(y_raw).isdigit():
            continue
        year = int(y_raw)
        if year < 1927 or year > 2027:
            continue

        title = (b.get("itemLabel", {}).get("value") or "").strip()
        if not title or title.startswith("Q") and title[1:].isdigit():
            continue

        key = (year, cid, mtype, tmdb_id_int)
        if key in seen:
            continue
        seen.add(key)

        records.append({
            "y": year,
            "c": cid,
            "cn": cn,
            "t": title,
            "m": mtype,
            "id": tmdb_id_int,
        })

    # Also run a second query for person-received awards whose statement has P1686 ("for work")
    # This recovers Oscars Best Director / Cinematography, Emmy Directing/Writing, etc.
    for_work_query = f"""
SELECT DISTINCT ?award ?work ?workLabel ?year ?pubYear ?tmdbM ?tmdbT WHERE {{
  VALUES ?award {{ {values} }}
  ?person wdt:P31 wd:Q5 ;
          p:P166 ?stmt .
  ?stmt ps:P166 ?award ;
        pq:P1686 ?work .
  OPTIONAL {{ ?work wdt:P4947 ?tmdbM . }}
  OPTIONAL {{ ?work wdt:P4983 ?tmdbT . }}
  FILTER(BOUND(?tmdbM) || BOUND(?tmdbT))
  OPTIONAL {{ ?stmt pq:P585 ?t . }}
  OPTIONAL {{ ?work wdt:P577 ?pub . }}
  OPTIONAL {{ ?work wdt:P580 ?start . }}
  BIND(YEAR(?t) AS ?year)
  BIND(COALESCE(YEAR(?pub), YEAR(?start)) AS ?pubYear)
  SERVICE wikibase:label {{ bd:serviceParam wikibase:language "zh-hans,zh-cn,zh,en". }}
}}
ORDER BY DESC(?year) DESC(?pubYear)
"""
    try:
        fw_data = run_sparql(for_work_query)
        for b in fw_data.get("results", {}).get("bindings", []):
            qid = b["award"]["value"].rsplit("/", 1)[-1]
            if qid not in cat_by_qid:
                continue
            cid, cn, default_mtype = cat_by_qid[qid]
            tmdb_m = b.get("tmdbM", {}).get("value")
            tmdb_t = b.get("tmdbT", {}).get("value")
            if default_mtype == "tv" and tmdb_t:
                mtype, tmdb_id = "tv", tmdb_t
            elif default_mtype == "movie" and tmdb_m:
                mtype, tmdb_id = "movie", tmdb_m
            elif tmdb_m:
                mtype, tmdb_id = "movie", tmdb_m
            elif tmdb_t:
                mtype, tmdb_id = "tv", tmdb_t
            else:
                continue
            if not str(tmdb_id).isdigit():
                continue
            tmdb_id_int = int(tmdb_id)
            y_raw = b.get("year", {}).get("value") or b.get("pubYear", {}).get("value")
            if not y_raw or not str(y_raw).isdigit():
                continue
            year = int(y_raw)
            if year < 1927 or year > 2027:
                continue
            title = (b.get("workLabel", {}).get("value") or "").strip()
            if not title or (title.startswith("Q") and title[1:].isdigit()):
                continue
            key = (year, cid, mtype, tmdb_id_int)
            if key in seen:
                continue
            seen.add(key)
            records.append({
                "y": year,
                "c": cid,
                "cn": cn,
                "t": title,
                "m": mtype,
                "id": tmdb_id_int,
            })
    except Exception as exc:
        print(f"  [WARN] for_work query failed for {award_def['id']}: {exc}", file=sys.stderr)

    cat_order = {cid: idx for idx, (cid, _, _, _) in enumerate(cats)}
    records.sort(key=lambda r: (-r["y"], cat_order.get(r["c"], 99), r["t"]))
    return records


# Verified recent-year supplements for categories where Wikidata P585 lags behind the ceremony
CURATED_SUPPLEMENTS: Dict[str, List[Dict]] = {
    "emmy": [
        # 2024 (76th Primetime Emmy Awards)
        {"y": 2024, "c": "drama", "cn": "最佳剧情剧集", "t": "幕府将军", "m": "tv", "id": 126308},
        {"y": 2024, "c": "directing_drama", "cn": "剧情剧最佳导演", "t": "幕府将军", "m": "tv", "id": 126308},
        {"y": 2024, "c": "comedy", "cn": "最佳喜剧剧集", "t": "绝望写手", "m": "tv", "id": 124101},
        {"y": 2024, "c": "writing_comedy", "cn": "喜剧剧最佳编剧", "t": "绝望写手", "m": "tv", "id": 124101},
        {"y": 2024, "c": "limited", "cn": "最佳限定剧", "t": "驯鹿宝贝", "m": "tv", "id": 241259},
        {"y": 2024, "c": "writing_limited", "cn": "限定剧最佳编剧", "t": "驯鹿宝贝", "m": "tv", "id": 241259},
        {"y": 2024, "c": "tv_movie", "cn": "最佳电视电影", "t": "猜谜女士", "m": "movie", "id": 787781},
        {"y": 2024, "c": "writing_drama", "cn": "剧情剧最佳编剧", "t": "流人", "m": "tv", "id": 95480},
        {"y": 2024, "c": "directing_comedy", "cn": "喜剧剧最佳导演", "t": "熊家餐馆", "m": "tv", "id": 136315},
        # 2025 (77th Primetime Emmy Awards — fill missing headline winners)
        {"y": 2025, "c": "comedy", "cn": "最佳喜剧剧集", "t": "片厂风云", "m": "tv", "id": 247767},
        {"y": 2025, "c": "limited", "cn": "最佳限定剧", "t": "混沌少年时", "m": "tv", "id": 249042},
        {"y": 2025, "c": "writing_limited", "cn": "限定剧最佳编剧", "t": "混沌少年时", "m": "tv", "id": 249042},
    ],
    "oscars": [
        # 2025 (97th Academy Awards)
        {"y": 2025, "c": "best_picture", "cn": "最佳影片", "t": "阿诺拉", "m": "movie", "id": 1064213},
        {"y": 2025, "c": "best_director", "cn": "最佳导演", "t": "阿诺拉", "m": "movie", "id": 1064213},
        {"y": 2025, "c": "original_screenplay", "cn": "最佳原创剧本", "t": "阿诺拉", "m": "movie", "id": 1064213},
        {"y": 2025, "c": "editing", "cn": "最佳剪辑", "t": "阿诺拉", "m": "movie", "id": 1064213},
        {"y": 2025, "c": "adapted_screenplay", "cn": "最佳改编剧本", "t": "秘密会议", "m": "movie", "id": 974576},
        {"y": 2025, "c": "international", "cn": "最佳国际影片", "t": "我仍在此", "m": "movie", "id": 1000837},
        {"y": 2025, "c": "animated", "cn": "最佳动画长片", "t": "猫猫的奇幻漂流", "m": "movie", "id": 823219},
        {"y": 2025, "c": "cinematography", "cn": "最佳摄影", "t": "粗野派", "m": "movie", "id": 549509},
        {"y": 2025, "c": "score", "cn": "最佳原创配乐", "t": "粗野派", "m": "movie", "id": 549509},
        {"y": 2025, "c": "vfx", "cn": "最佳视觉效果", "t": "沙丘2", "m": "movie", "id": 693134},
        {"y": 2025, "c": "sound", "cn": "最佳音效", "t": "沙丘2", "m": "movie", "id": 693134},
        {"y": 2025, "c": "production_design", "cn": "最佳艺术指导", "t": "魔法坏女巫", "m": "movie", "id": 402431},
        {"y": 2025, "c": "costume", "cn": "最佳服装设计", "t": "魔法坏女巫", "m": "movie", "id": 402431},
    ],
}


def merge_supplements(aid: str, records: List[Dict], cats: List[Tuple[str, str, str, str]]) -> List[Dict]:
    seen = {(r["y"], r["c"], r["m"], r["id"]) for r in records}
    for sup in CURATED_SUPPLEMENTS.get(aid, []):
        k = (sup["y"], sup["c"], sup["m"], sup["id"])
        if k not in seen:
            seen.add(k)
            records.append(dict(sup))
    cat_order = {cid: idx for idx, (cid, _, _, _) in enumerate(cats)}
    records.sort(key=lambda r: (-r["y"], cat_order.get(r["c"], 99), r["t"]))
    return records


def main() -> int:
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    cst = timezone(timedelta(hours=8))
    index_awards = []
    total_records = 0

    for adef in AWARD_DEFS:
        aid = adef["id"]
        print(f"[INFO] Fetching {aid} ({adef['name']}) ...")
        records = merge_supplements(aid, fetch_award_records(adef), adef["categories"])
        out_path = OUT_DIR / f"{aid}.json"
        out_path.write_text(json.dumps(records, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

        years = sorted({r["y"] for r in records}, reverse=True)
        present_cats = []
        cat_counts: Dict[str, int] = {}
        for r in records:
            cat_counts[r["c"]] = cat_counts.get(r["c"], 0) + 1
        for cid, cn, _, _ in adef["categories"]:
            if cat_counts.get(cid, 0) > 0:
                present_cats.append({"id": cid, "name": cn, "count": cat_counts[cid]})

        index_awards.append({
            "id": aid,
            "name": adef["name"],
            "short": adef["short"],
            "count": len(records),
            "years": years,
            "categories": present_cats,
        })
        total_records += len(records)
        print(f"[OK] {aid}: {len(records)} records, {len(years)} years ({years[-1] if years else '-'}..{years[0] if years else '-'}), {len(present_cats)} categories")
        time.sleep(0.5)

    index_payload = {
        "updatedAt": datetime.now(cst).strftime("%Y-%m-%d %H:%M:%S +08:00"),
        "totalRecords": total_records,
        "awards": index_awards,
    }
    (OUT_DIR / "index.json").write_text(json.dumps(index_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"[DONE] Total {total_records} award records saved to {OUT_DIR}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
