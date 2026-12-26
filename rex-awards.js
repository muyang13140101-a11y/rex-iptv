var WidgetMetadata = {
  id: "com.muyang.rex.awards",
  title: "主流影视奖项",
  version: "1.2.0",
  requiredVersion: "0.0.7",
  contentType: "video",
  description: "按「奖项 → 年份 → 单个奖项」三级浏览 12 大主流影视奖项全部历史年份的获奖作品（仅含作品/导演/编剧/摄影/剪辑/配乐/视效/群像等非个人表演奖），自动对接 Rex 内置 TMDB 拉取全界面高清海报与简介。",
  author: "muyang13140101-a11y",
  site: "https://github.com/muyang13140101-a11y/rex-iptv",
  iconurl: "https://muyang13140101-a11y.github.io/rex-iptv/dist/awards/covers/p_oscars.jpg?v=20261226a1",
  detailCacheDuration: 3600,
  continuousPlay: false,
  globalParams: [
    {
      name: "dataMirror",
      title: "数据节点（国内多镜像）",
      type: "enumeration",
      description: "自动按 GitHub Pages / Fastly / jsDelivr 回退",
      enumOptions: [
        { title: "自动回退（推荐）", value: "auto" },
        { title: "GitHub Pages 直连", value: "pages" },
        { title: "Fastly jsDelivr CDN", value: "fastly" },
        { title: "jsDelivr 主节点 CDN", value: "cdn" },
        { title: "GitHub Raw", value: "raw" }
      ]
    },
    {
      name: "tmdbCover",
      title: "TMDB 海报封面",
      type: "enumeration",
      description: "自动通过 Rex 内置 TMDB 为列表页/年份页补全高清海报与背景",
      enumOptions: [
        { title: "开启（全界面显示高清封面，推荐）", value: "on" },
        { title: "关闭（极速纯文字）", value: "off" }
      ]
    }
  ],
  modules: [
    {
      id: "awards_home",
      title: "全部奖项（三级浏览）",
      subtitle: "点击奖项 → 选择年份 → 查看每个奖项获奖作品",
      functionName: "loadAwardsHome",
      type: "video",
      cacheDuration: 3600,
      params: []
    },
    {
      id: "oscars",
      title: "奥斯卡金像奖",
      subtitle: "按年份 / 单个奖项浏览",
      functionName: "loadOscars",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "category",
          title: "单个奖项",
          type: "enumeration",
          enumOptions: [
            { title: "全部奖项", value: "ALL" },
            { title: "最佳影片", value: "best_picture" },
            { title: "最佳导演", value: "best_director" },
            { title: "最佳原创剧本", value: "original_screenplay" },
            { title: "最佳改编剧本", value: "adapted_screenplay" },
            { title: "最佳国际影片", value: "international" },
            { title: "最佳动画长片", value: "animated" },
            { title: "最佳纪录长片", value: "documentary" },
            { title: "最佳摄影", value: "cinematography" },
            { title: "最佳剪辑", value: "editing" },
            { title: "最佳艺术指导", value: "production_design" },
            { title: "最佳服装设计", value: "costume" },
            { title: "最佳化妆发型", value: "makeup" },
            { title: "最佳原创配乐", value: "score" },
            { title: "最佳视觉效果", value: "vfx" },
            { title: "最佳音效", value: "sound" }
          ]
        },
        {
          name: "year",
          title: "年份（留空=全部年份）",
          type: "input",
          value: "",
          placeholders: [{ title: "全部年份", value: "" }, { title: "2025", value: "2025" }, { title: "2024", value: "2024" }]
        },
        { name: "page", title: "页码", type: "page" }
      ]
    },
    {
      id: "emmy",
      title: "艾美奖",
      subtitle: "按年份 / 单个奖项浏览",
      functionName: "loadEmmy",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "category",
          title: "单个奖项",
          type: "enumeration",
          enumOptions: [
            { title: "全部奖项", value: "ALL" },
            { title: "最佳剧情剧集", value: "drama" },
            { title: "最佳喜剧剧集", value: "comedy" },
            { title: "最佳限定剧", value: "limited" },
            { title: "最佳电视电影", value: "tv_movie" },
            { title: "剧情剧最佳导演", value: "directing_drama" },
            { title: "喜剧剧最佳导演", value: "directing_comedy" },
            { title: "限定剧最佳导演", value: "directing_limited" },
            { title: "剧情剧最佳编剧", value: "writing_drama" },
            { title: "喜剧剧最佳编剧", value: "writing_comedy" },
            { title: "限定剧最佳编剧", value: "writing_limited" }
          ]
        },
        {
          name: "year",
          title: "年份（留空=全部年份）",
          type: "input",
          value: "",
          placeholders: [{ title: "全部年份", value: "" }, { title: "2025", value: "2025" }, { title: "2024", value: "2024" }]
        },
        { name: "page", title: "页码", type: "page" }
      ]
    },
    {
      id: "bafta",
      title: "英国学院奖 (BAFTA)",
      subtitle: "电影 + 电视按年份浏览",
      functionName: "loadBafta",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "category",
          title: "单个奖项",
          type: "enumeration",
          enumOptions: [
            { title: "全部奖项", value: "ALL" },
            { title: "最佳影片", value: "best_film" },
            { title: "最佳英国电影", value: "british_film" },
            { title: "最佳非英语片", value: "non_english" },
            { title: "最佳导演", value: "director" },
            { title: "最佳原创剧本", value: "original_screenplay" },
            { title: "最佳改编剧本", value: "adapted_screenplay" },
            { title: "最佳动画片", value: "animated" },
            { title: "最佳纪录片", value: "documentary" },
            { title: "最佳摄影", value: "cinematography" },
            { title: "最佳剪辑", value: "editing" },
            { title: "最佳原创音乐", value: "music" },
            { title: "最佳视觉效果", value: "vfx" },
            { title: "电视最佳剧情剧", value: "tv_drama" },
            { title: "电视最佳迷你剧", value: "tv_mini" },
            { title: "电视最佳喜剧", value: "tv_comedy" },
            { title: "电视最佳国际剧", value: "tv_international" }
          ]
        },
        {
          name: "year",
          title: "年份（留空=全部年份）",
          type: "input",
          value: "",
          placeholders: [{ title: "全部年份", value: "" }, { title: "2024", value: "2024" }]
        },
        { name: "page", title: "页码", type: "page" }
      ]
    },
    {
      id: "golden_globe",
      title: "金球奖",
      subtitle: "电影 + 剧集按年份浏览",
      functionName: "loadGoldenGlobe",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "category",
          title: "单个奖项",
          type: "enumeration",
          enumOptions: [
            { title: "全部奖项", value: "ALL" },
            { title: "最佳剧情片", value: "drama_film" },
            { title: "最佳音乐喜剧片", value: "comedy_film" },
            { title: "最佳导演", value: "director" },
            { title: "最佳剧本", value: "screenplay" },
            { title: "最佳外语片", value: "foreign" },
            { title: "最佳动画片", value: "animated" },
            { title: "最佳原创配乐", value: "score" },
            { title: "最佳剧情剧集", value: "tv_drama" },
            { title: "最佳音乐喜剧剧", value: "tv_comedy" },
            { title: "最佳限定剧", value: "tv_limited" }
          ]
        },
        {
          name: "year",
          title: "年份（留空=全部年份）",
          type: "input",
          value: "",
          placeholders: [{ title: "全部年份", value: "" }, { title: "2024", value: "2024" }]
        },
        { name: "page", title: "页码", type: "page" }
      ]
    },
    {
      id: "festivals",
      title: "欧洲三大电影节",
      subtitle: "戛纳 · 威尼斯 · 柏林",
      functionName: "loadFestivals",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "award",
          title: "电影节",
          type: "enumeration",
          enumOptions: [
            { title: "三大电影节合并", value: "ALL" },
            { title: "戛纳电影节", value: "cannes" },
            { title: "威尼斯电影节", value: "venice" },
            { title: "柏林电影节", value: "berlin" }
          ]
        },
        {
          name: "year",
          title: "年份（留空=全部年份）",
          type: "input",
          value: "",
          placeholders: [{ title: "全部年份", value: "" }, { title: "2024", value: "2024" }]
        },
        { name: "page", title: "页码", type: "page" }
      ]
    },
    {
      id: "chinese_awards",
      title: "华语三大奖",
      subtitle: "金马奖 · 香港金像奖 · 中国金鸡奖",
      functionName: "loadChineseAwards",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "award",
          title: "奖项",
          type: "enumeration",
          enumOptions: [
            { title: "华语三大合并", value: "ALL" },
            { title: "金马奖", value: "golden_horse" },
            { title: "香港电影金像奖", value: "hkfa" },
            { title: "中国电影金鸡奖", value: "golden_rooster" }
          ]
        },
        {
          name: "year",
          title: "年份（留空=全部年份）",
          type: "input",
          value: "",
          placeholders: [{ title: "全部年份", value: "" }, { title: "2023", value: "2023" }]
        },
        { name: "page", title: "页码", type: "page" }
      ]
    },
    {
      id: "guild_critics",
      title: "评论家选择 · 演员工会",
      subtitle: "Critics' Choice + SAG 群像获奖作品",
      functionName: "loadGuildCritics",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "award",
          title: "奖项",
          type: "enumeration",
          enumOptions: [
            { title: "合并显示", value: "ALL" },
            { title: "评论家选择奖", value: "critics_choice" },
            { title: "演员工会奖（群像）", value: "sag" }
          ]
        },
        {
          name: "year",
          title: "年份（留空=全部年份）",
          type: "input",
          value: "",
          placeholders: [{ title: "全部年份", value: "" }, { title: "2024", value: "2024" }]
        },
        { name: "page", title: "页码", type: "page" }
      ]
    }
  ],
  search: {
    id: "search",
    title: "搜索奖项 / 作品",
    functionName: "search",
    params: [{ name: "page", title: "页码", type: "page" }]
  }
};

var REPO_OWNER = "muyang13140101-a11y";
var REPO_NAME = "rex-iptv";
var COVER_VERSION = "20261226a1";
var COVER_BASE = "https://" + REPO_OWNER + ".github.io/" + REPO_NAME + "/dist/awards/covers";
var TMDB_IMG_POSTER = "https://image.tmdb.org/t/p/w500";
var TMDB_IMG_BACKDROP = "https://image.tmdb.org/t/p/w1280";

var ALL_AWARD_IDS = [
  "oscars", "emmy", "bafta", "golden_globe",
  "cannes", "venice", "berlin",
  "golden_horse", "hkfa", "golden_rooster",
  "critics_choice", "sag"
];

var AWARD_META = {
  oscars:         { name: "奥斯卡金像奖",   short: "奥斯卡",     en: "Academy Awards",     desc: "1929–2026 · 15类非演员奖项" },
  emmy:           { name: "艾美奖",         short: "艾美奖",     en: "Emmy Awards",        desc: "1955–2026 · 剧情/喜剧/限定剧/导演/编剧" },
  bafta:          { name: "英国学院奖",     short: "英国学院奖", en: "BAFTA",              desc: "1948–2026 · 电影 + 电视 16类奖项" },
  golden_globe:   { name: "金球奖",         short: "金球奖",     en: "Golden Globe",       desc: "1944–2026 · 电影 + 剧集 10类奖项" },
  cannes:         { name: "戛纳电影节",     short: "戛纳",       en: "Festival de Cannes", desc: "1946–2027 · 金棕榈/评审团/导演/编剧" },
  venice:         { name: "威尼斯电影节",   short: "威尼斯",     en: "La Biennale",        desc: "1937–2026 · 金狮/银狮/评审团特别奖" },
  berlin:         { name: "柏林电影节",     short: "柏林",       en: "Berlinale",          desc: "1951–2026 · 金熊/银熊/导演/剧本" },
  golden_horse:   { name: "金马奖",         short: "金马奖",     en: "Golden Horse",       desc: "1962–2025 · 华语电影重要技术与影片奖" },
  hkfa:           { name: "香港电影金像奖", short: "金像奖",     en: "HKFA",               desc: "1981–2023 · 最佳电影/导演/摄影/动作" },
  golden_rooster: { name: "中国电影金鸡奖", short: "金鸡奖",     en: "Golden Rooster",     desc: "1980–2023 · 最佳故事片/导演/编剧/美术片" },
  critics_choice: { name: "评论家选择奖",   short: "评论家选择", en: "Critics Choice",     desc: "1996–2026 · 电影 + 剧集 11类奖项" },
  sag:            { name: "演员工会奖",     short: "演员工会奖", en: "SAG Awards",         desc: "1994–2025 · 仅收录电影/剧集群像奖" }
};

var PAGE_SIZE = 24;
var CACHE_TTL_MS = 6 * 3600 * 1000;
var TMDB_BATCH_SIZE = 8;
var MAX_YEARS_COVER_HYDRATE = 24;
var FETCH_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

var MIRROR_BASES = {
  pages: "https://" + REPO_OWNER + ".github.io/" + REPO_NAME + "/dist/awards",
  fastly: "https://fastly.jsdelivr.net/gh/" + REPO_OWNER + "/" + REPO_NAME + "@main/dist/awards",
  cdn: "https://cdn.jsdelivr.net/gh/" + REPO_OWNER + "/" + REPO_NAME + "@main/dist/awards",
  raw: "https://raw.githubusercontent.com/" + REPO_OWNER + "/" + REPO_NAME + "/main/dist/awards"
};

function readJsonStorage(key, fallback) {
  try {
    var raw = Widget.storage.get(key);
    if (!raw) return fallback;
    return typeof raw === "string" ? JSON.parse(raw) : raw;
  } catch (e) {
    return fallback;
  }
}

function writeJsonStorage(key, val) {
  try {
    Widget.storage.set(key, JSON.stringify(val));
  } catch (e) {
    // ignore oversized storage
  }
}

function getAwardCovers(aid) {
  var v = "?v=" + COVER_VERSION;
  return {
    portrait: COVER_BASE + "/p_" + aid + ".jpg" + v,
    landscape: COVER_BASE + "/c_" + aid + ".jpg" + v
  };
}

function readSettings(params) {
  var saved = readJsonStorage("rex_awards_settings_v1", {});
  var p = (params && typeof params === "object") ? params : {};
  var merged = {
    dataMirror: String(p.dataMirror || saved.dataMirror || "auto"),
    tmdbCover: String(p.tmdbCover || saved.tmdbCover || "on")
  };
  if (p.dataMirror != null || p.tmdbCover != null) {
    writeJsonStorage("rex_awards_settings_v1", merged);
  }
  return merged;
}

function getBaseList(dataMirror) {
  if (dataMirror && MIRROR_BASES[dataMirror]) {
    return [MIRROR_BASES[dataMirror]];
  }
  return [MIRROR_BASES.pages, MIRROR_BASES.fastly, MIRROR_BASES.cdn, MIRROR_BASES.raw];
}

async function fetchAwardData(awardId, dataMirror) {
  var cacheKey = "rex_award_" + awardId + "_v2";
  var cached = readJsonStorage(cacheKey, null);
  if (cached && Array.isArray(cached.data) && (Date.now() - Number(cached.ts || 0)) < CACHE_TTL_MS) {
    return cached.data;
  }

  var bases = getBaseList(dataMirror);
  var lastErr = null;
  for (var i = 0; i < bases.length; i++) {
    var url = bases[i] + "/" + awardId + ".json";
    try {
      var resp = await Widget.http.request({
        url: url,
        method: "GET",
        timeout: 8,
        headers: { "User-Agent": FETCH_UA, "Accept": "application/json" }
      });
      var data = resp.data;
      if (typeof data === "string") data = JSON.parse(data);
      if (Array.isArray(data)) {
        writeJsonStorage(cacheKey, { ts: Date.now(), data: data });
        return data;
      }
    } catch (e) {
      lastErr = e;
    }
  }
  throw new Error("加载奖项数据失败(" + awardId + ")：" + (lastErr && lastErr.message ? lastErr.message : "网络不可达"));
}

async function fetchAwardsList(awardIds, dataMirror) {
  var all = [];
  for (var i = 0; i < awardIds.length; i++) {
    var aid = awardIds[i];
    var meta = AWARD_META[aid] || { name: aid, short: aid };
    try {
      var rows = await fetchAwardData(aid, dataMirror);
      for (var j = 0; j < rows.length; j++) {
        var r = rows[j];
        all.push({
          awardId: aid,
          awardName: meta.name,
          awardShort: meta.short,
          y: Number(r.y) || 0,
          c: String(r.c || ""),
          cn: String(r.cn || ""),
          t: String(r.t || ""),
          m: r.m === "tv" ? "tv" : "movie",
          id: Number(r.id) || 0
        });
      }
    } catch (e) {
      console.warn(String(e && e.message ? e.message : e));
    }
  }
  if (all.length === 0) {
    throw new Error("未能加载任何奖项数据，请检查网络或切换数据节点");
  }
  return all;
}

async function getTmdbMeta(mediaType, tmdbId) {
  var key = "tmdb_c_" + mediaType + "_" + tmdbId;
  var cached = readJsonStorage(key, null);
  if (cached && typeof cached === "object") {
    return cached;
  }
  if (typeof Widget === "undefined" || !Widget.tmdb || typeof Widget.tmdb.get !== "function") {
    return null;
  }
  try {
    var body = await Widget.tmdb.get(mediaType + "/" + tmdbId, {
      params: { language: "zh-CN" }
    });
    if (body && typeof body === "object") {
      var info = {
        p: body.poster_path || "",
        b: body.backdrop_path || "",
        r: typeof body.vote_average === "number" ? Math.round(body.vote_average * 10) / 10 : null,
        t: body.title || body.name || "",
        d: body.release_date || body.first_air_date || ""
      };
      writeJsonStorage(key, info);
      return info;
    }
  } catch (e) {
    // ignore single TMDB lookup failure
  }
  return null;
}

async function hydrateTmdbItems(items, enabled) {
  if (!enabled || items.length === 0) return items;
  for (var i = 0; i < items.length; i += TMDB_BATCH_SIZE) {
    var slice = items.slice(i, i + TMDB_BATCH_SIZE);
    await Promise.all(slice.map(async function (item) {
      if (!item || !item.id || !item.mediaType) return;
      var info = await getTmdbMeta(item.mediaType, item.id);
      if (!info) return;
      if (item.type === "tmdb") {
        if (info.p) item.posterPath = info.p;
        if (info.b) item.backdropPath = info.b;
        if (info.r != null) item.rating = info.r;
        if (info.t) item.title = info.t;
        if (info.d) item.releaseDate = info.d;
      }
    }));
  }
  return items;
}

function normalizeYearFilter(raw) {
  var s = String(raw || "").trim();
  if (!s) return 0;
  var m = /(\d{4})/.exec(s);
  if (m) return Number(m[1]) || 0;
  var m2 = /^(\d{2})$/.exec(s);
  if (m2) {
    var yy = Number(m2[1]);
    return yy <= 30 ? (2000 + yy) : (1900 + yy);
  }
  return 0;
}

async function queryAndFormat(records, opts) {
  var targetYear = normalizeYearFilter(opts.year);
  var catExact = opts.categoryExact && opts.categoryExact !== "ALL" ? String(opts.categoryExact) : "";
  var textKw = String(opts.textKeyword || "").trim().toLowerCase();

  var filtered = records.filter(function (r) {
    if (!r.id || !r.t) return false;
    if (targetYear && r.y !== targetYear) return false;
    if (catExact && r.c !== catExact) return false;
    if (textKw) {
      var hay = (r.t + " " + r.awardName + " " + r.cn + " " + r.y).toLowerCase();
      if (hay.indexOf(textKw) === -1) return false;
    }
    return true;
  });

  filtered.sort(function (a, b) {
    if (a.y !== b.y) return b.y - a.y;
    if (a.awardId !== b.awardId) return a.awardId.localeCompare(b.awardId);
    return a.cn.localeCompare(b.cn, "zh-CN");
  });

  var items = filtered.map(function (row) {
    return {
      id: row.id,
      type: "tmdb",
      mediaType: row.m,
      title: row.t,
      subtitle: row.y + " · " + row.awardShort + " · " + row.cn,
      genreTitle: row.awardName,
      releaseDate: row.y + "-01-01",
      description: row.y + "年 " + row.awardName + " · " + row.cn + " 获奖作品"
    };
  });

  var page = Number(opts.page) || 1;
  if (page < 1) page = 1;
  var start = (page - 1) * PAGE_SIZE;
  if (start >= items.length) return [];
  var paged = items.slice(start, start + PAGE_SIZE);
  return hydrateTmdbItems(paged, opts.tmdbCover !== "off");
}

// Level 1: 12 Award Body Cards (frameless self-hosted covers)
async function loadAwardsHome(params) {
  readSettings(params);
  return ALL_AWARD_IDS.map(function (aid) {
    var meta = AWARD_META[aid];
    var covers = getAwardCovers(aid);
    return {
      id: "award:" + aid,
      type: "url",
      link: "award:" + aid,
      title: meta.name,
      subtitle: meta.desc,
      genreTitle: meta.short,
      description: meta.name + "（" + meta.en + "）\n" + meta.desc + "\n点击进入按年份浏览历届获奖作品。",
      coverUrl: covers.portrait,
      posterPath: covers.portrait,
      detailPoster: covers.portrait,
      backdropPath: covers.landscape
    };
  });
}

// Level 2 & Level 3 drill-down via loadDetail(link)
async function loadDetail(link) {
  var raw = String(link || "").trim();
  var m = /^award:([a-z_]+)(?::(\d{4}))?$/.exec(raw);
  if (!m) {
    throw new Error("无法识别的奖项链接：" + raw);
  }
  var aid = m[1];
  var yearStr = m[2] || "";
  var meta = AWARD_META[aid];
  if (!meta) {
    throw new Error("未知奖项：" + aid);
  }

  var settings = readSettings(null);
  var awardCovers = getAwardCovers(aid);
  var rows = await fetchAwardsList([aid], settings.dataMirror);

  // Level 2: award:<id> -> list of years (descending), each card uses that year's top winner TMDB cover!
  if (!yearStr) {
    var byYear = {};
    for (var i = 0; i < rows.length; i++) {
      var r = rows[i];
      if (!byYear[r.y]) byYear[r.y] = [];
      byYear[r.y].push(r);
    }
    var years = Object.keys(byYear).map(Number).sort(function (a, b) { return b - a; });
    var yearItems = years.map(function (y) {
      var list = byYear[y];
      var lead = list[0];
      return {
        id: "award:" + aid + ":" + y,
        type: "url",
        link: "award:" + aid + ":" + y,
        title: y + "年",
        subtitle: lead.cn + "：" + lead.t + "（共" + list.length + "项）",
        description: y + "年 " + meta.name + "，共收录 " + list.length + " 项获奖记录，点击查看当年每个奖项。",
        coverUrl: awardCovers.portrait,
        posterPath: awardCovers.portrait,
        backdropPath: awardCovers.landscape,
        _lead: lead
      };
    });

    // Hydrate top 24 most recent years with their headline winner's real TMDB poster!
    if (settings.tmdbCover !== "off") {
      var toHydrate = yearItems.slice(0, MAX_YEARS_COVER_HYDRATE);
      for (var k = 0; k < toHydrate.length; k += TMDB_BATCH_SIZE) {
        var batch = toHydrate.slice(k, k + TMDB_BATCH_SIZE);
        await Promise.all(batch.map(async function (yItem) {
          var lead = yItem._lead;
          var info = await getTmdbMeta(lead.m, lead.id);
          if (info && info.p) {
            yItem.posterPath = TMDB_IMG_POSTER + info.p;
            yItem.coverUrl = TMDB_IMG_POSTER + info.p;
          }
          if (info && info.b) {
            yItem.backdropPath = TMDB_IMG_BACKDROP + info.b;
          }
        }));
      }
    }
    for (var z = 0; z < yearItems.length; z++) {
      delete yearItems[z]._lead;
    }

    return {
      id: "award:" + aid,
      type: "url",
      link: "award:" + aid,
      title: meta.name,
      subtitle: meta.desc,
      description: meta.name + "（" + meta.en + "）历届获奖年份列表，点击任意年份查看当年各个单项奖。",
      genreTitle: meta.short,
      coverUrl: awardCovers.portrait,
      posterPath: awardCovers.portrait,
      detailPoster: awardCovers.portrait,
      backdropPath: awardCovers.landscape,
      childItems: yearItems
    };
  }

  // Level 3: award:<id>:<year> -> individual prize categories for that year, each linked directly to TMDB!
  var targetYear = Number(yearStr);
  var yearRows = rows.filter(function (r) { return r.y === targetYear; });
  if (yearRows.length === 0) {
    throw new Error(targetYear + "年 " + meta.name + " 暂无收录记录");
  }

  var prizeItems = yearRows.map(function (row) {
    return {
      id: row.id,
      type: "tmdb",
      mediaType: row.m,
      title: row.cn + " · " + row.t,
      subtitle: targetYear + " · " + meta.short + " · " + row.cn,
      genreTitle: row.cn,
      releaseDate: targetYear + "-01-01",
      description: targetYear + "年 " + meta.name + "「" + row.cn + "」获奖作品：" + row.t
    };
  });

  await hydrateTmdbItems(prizeItems, settings.tmdbCover !== "off");

  var firstBackdrop = awardCovers.landscape;
  var firstPoster = awardCovers.portrait;
  for (var p = 0; p < prizeItems.length; p++) {
    if (prizeItems[p].posterPath && firstPoster === awardCovers.portrait) {
      firstPoster = TMDB_IMG_POSTER + prizeItems[p].posterPath;
    }
    if (prizeItems[p].backdropPath && firstBackdrop === awardCovers.landscape) {
      firstBackdrop = TMDB_IMG_BACKDROP + prizeItems[p].backdropPath;
    }
  }

  return {
    id: "award:" + aid + ":" + targetYear,
    type: "url",
    link: "award:" + aid + ":" + targetYear,
    title: targetYear + "年 " + meta.name,
    subtitle: "共 " + prizeItems.length + " 个单项奖",
    description: targetYear + "年 " + meta.name + " 全部非演员获奖作品（点击任意作品直达 TMDB 详情页播放与查字幕）。",
    genreTitle: meta.short,
    coverUrl: firstPoster,
    posterPath: firstPoster,
    detailPoster: firstPoster,
    backdropPath: firstBackdrop,
    childItems: prizeItems
  };
}

async function loadOscars(params) {
  var p = params || {};
  var s = readSettings(p);
  var rows = await fetchAwardsList(["oscars"], s.dataMirror);
  return queryAndFormat(rows, { year: p.year, categoryExact: p.category, page: p.page, tmdbCover: s.tmdbCover });
}

async function loadEmmy(params) {
  var p = params || {};
  var s = readSettings(p);
  var rows = await fetchAwardsList(["emmy"], s.dataMirror);
  return queryAndFormat(rows, { year: p.year, categoryExact: p.category, page: p.page, tmdbCover: s.tmdbCover });
}

async function loadBafta(params) {
  var p = params || {};
  var s = readSettings(p);
  var rows = await fetchAwardsList(["bafta"], s.dataMirror);
  return queryAndFormat(rows, { year: p.year, categoryExact: p.category, page: p.page, tmdbCover: s.tmdbCover });
}

async function loadGoldenGlobe(params) {
  var p = params || {};
  var s = readSettings(p);
  var rows = await fetchAwardsList(["golden_globe"], s.dataMirror);
  return queryAndFormat(rows, { year: p.year, categoryExact: p.category, page: p.page, tmdbCover: s.tmdbCover });
}

async function loadFestivals(params) {
  var p = params || {};
  var s = readSettings(p);
  var award = String(p.award || "ALL");
  var ids = award === "ALL" ? ["cannes", "venice", "berlin"] : [award];
  var rows = await fetchAwardsList(ids, s.dataMirror);
  return queryAndFormat(rows, { year: p.year, page: p.page, tmdbCover: s.tmdbCover });
}

async function loadChineseAwards(params) {
  var p = params || {};
  var s = readSettings(p);
  var award = String(p.award || "ALL");
  var ids = award === "ALL" ? ["golden_horse", "hkfa", "golden_rooster"] : [award];
  var rows = await fetchAwardsList(ids, s.dataMirror);
  return queryAndFormat(rows, { year: p.year, page: p.page, tmdbCover: s.tmdbCover });
}

async function loadGuildCritics(params) {
  var p = params || {};
  var s = readSettings(p);
  var award = String(p.award || "ALL");
  var ids = award === "ALL" ? ["critics_choice", "sag"] : [award];
  var rows = await fetchAwardsList(ids, s.dataMirror);
  return queryAndFormat(rows, { year: p.year, page: p.page, tmdbCover: s.tmdbCover });
}

async function search(params) {
  var p = params || {};
  var kw = String(p.keyword || "").trim();
  if (!kw) return [];
  var s = readSettings(p);
  var rows = await fetchAwardsList(ALL_AWARD_IDS, s.dataMirror);
  return queryAndFormat(rows, { textKeyword: kw, page: p.page, tmdbCover: s.tmdbCover });
}
