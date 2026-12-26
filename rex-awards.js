var WidgetMetadata = {
  id: "com.muyang.rex.awards",
  title: "主流影视奖项",
  version: "1.1.0",
  requiredVersion: "0.0.7",
  contentType: "video",
  description: "收录奥斯卡、艾美奖、英国学院奖（BAFTA）、金球奖、戛纳、威尼斯、柏林、金马奖、香港金像奖、金鸡奖、评论家选择奖、演员工会奖（仅群像奖）共 12 大主流奖项全部历史年份的获奖作品（仅含作品/导演/编剧/摄影/剪辑/配乐/视效等非个人表演奖项），支持按奖项、年份、奖项名称筛选，直连 TMDB 原生详情页。",
  author: "muyang13140101-a11y",
  site: "https://github.com/muyang13140101-a11y/rex-iptv",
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
      name: "mergeSameWork",
      title: "同作品多奖合并",
      type: "enumeration",
      description: "同一部电影/剧集在同年同奖项获得多项大奖时合并为一张卡片显示",
      enumOptions: [
        { title: "合并显示（推荐，如 最佳影片/导演/摄影）", value: "on" },
        { title: "逐项分开显示", value: "off" }
      ]
    }
  ],
  modules: [
    {
      id: "browse_awards",
      title: "按奖项 · 年份筛选",
      subtitle: "自由组合奖项、年份与具体奖项名称",
      functionName: "loadBrowse",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "award",
          title: "奖项",
          type: "enumeration",
          enumOptions: [
            { title: "全部十二大奖项", value: "ALL" },
            { title: "奥斯卡金像奖", value: "oscars" },
            { title: "艾美奖", value: "emmy" },
            { title: "英国学院奖 (BAFTA)", value: "bafta" },
            { title: "金球奖", value: "golden_globe" },
            { title: "戛纳电影节", value: "cannes" },
            { title: "威尼斯电影节", value: "venice" },
            { title: "柏林电影节", value: "berlin" },
            { title: "金马奖", value: "golden_horse" },
            { title: "香港电影金像奖", value: "hkfa" },
            { title: "中国电影金鸡奖", value: "golden_rooster" },
            { title: "评论家选择奖", value: "critics_choice" },
            { title: "演员工会奖（群像）", value: "sag" }
          ]
        },
        {
          name: "year",
          title: "年份（留空=全部年份）",
          type: "input",
          value: "",
          description: "例如输入 2024、2023、1994",
          placeholders: [
            { title: "全部年份", value: "" },
            { title: "2024", value: "2024" },
            { title: "2025", value: "2025" },
            { title: "2023", value: "2023" }
          ]
        },
        {
          name: "category",
          title: "奖项名称关键词（可选）",
          type: "input",
          value: "",
          description: "例如：最佳影片、限定剧、迷你剧、摄影、导演",
          placeholders: [
            { title: "全部奖项类别", value: "" },
            { title: "最佳影片", value: "最佳影片" },
            { title: "限定剧", value: "限定剧" },
            { title: "摄影", value: "摄影" },
            { title: "导演", value: "导演" }
          ]
        },
        { name: "page", title: "页码", type: "page" }
      ]
    },
    {
      id: "oscars",
      title: "奥斯卡金像奖",
      subtitle: "历届奥斯卡非演员类获奖作品",
      functionName: "loadOscars",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "category",
          title: "奖项名称",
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
          placeholders: [{ title: "全部年份", value: "" }, { title: "2024", value: "2024" }]
        },
        { name: "page", title: "页码", type: "page" }
      ]
    },
    {
      id: "emmy",
      title: "艾美奖",
      subtitle: "剧情剧 / 喜剧剧 / 限定剧 / 导演编剧",
      functionName: "loadEmmy",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "category",
          title: "奖项名称",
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
          placeholders: [{ title: "全部年份", value: "" }, { title: "2024", value: "2024" }]
        },
        { name: "page", title: "页码", type: "page" }
      ]
    },
    {
      id: "bafta",
      title: "英国学院奖 (BAFTA)",
      subtitle: "电影 + 电视非演员类获奖作品",
      functionName: "loadBafta",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "category",
          title: "奖项名称",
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
      subtitle: "电影 + 剧集主要获奖作品",
      functionName: "loadGoldenGlobe",
      type: "video",
      cacheDuration: 3600,
      params: [
        {
          name: "category",
          title: "奖项名称",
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
      subtitle: "戛纳 · 威尼斯 · 柏林历届获奖影片",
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
          name: "category",
          title: "奖项名称关键词（可选）",
          type: "input",
          value: "",
          placeholders: [
            { title: "全部奖项", value: "" },
            { title: "金棕榈", value: "金棕榈" },
            { title: "金狮", value: "金狮" },
            { title: "金熊", value: "金熊" }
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
          name: "category",
          title: "奖项名称关键词（可选）",
          type: "input",
          value: "",
          placeholders: [
            { title: "全部奖项", value: "" },
            { title: "最佳导演", value: "导演" },
            { title: "最佳摄影", value: "摄影" },
            { title: "最佳动作", value: "动作" }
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
          name: "category",
          title: "奖项名称关键词（可选）",
          type: "input",
          value: "",
          placeholders: [
            { title: "全部奖项", value: "" },
            { title: "最佳影片", value: "最佳影片" },
            { title: "限定剧", value: "限定剧" },
            { title: "群像", value: "群像" }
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
var ALL_AWARD_IDS = [
  "oscars", "emmy", "bafta", "golden_globe",
  "cannes", "venice", "berlin",
  "golden_horse", "hkfa", "golden_rooster",
  "critics_choice", "sag"
];
var AWARD_NAMES = {
  oscars: "奥斯卡金像奖",
  emmy: "艾美奖",
  bafta: "英国学院奖",
  golden_globe: "金球奖",
  cannes: "戛纳电影节",
  venice: "威尼斯电影节",
  berlin: "柏林电影节",
  golden_horse: "金马奖",
  hkfa: "香港电影金像奖",
  golden_rooster: "中国电影金鸡奖",
  critics_choice: "评论家选择奖",
  sag: "演员工会奖"
};
var AWARD_SHORT = {
  oscars: "奥斯卡",
  emmy: "艾美奖",
  bafta: "英国学院奖",
  golden_globe: "金球奖",
  cannes: "戛纳",
  venice: "威尼斯",
  berlin: "柏林",
  golden_horse: "金马奖",
  hkfa: "金像奖",
  golden_rooster: "金鸡奖",
  critics_choice: "评论家选择",
  sag: "演员工会奖"
};
var PAGE_SIZE = 30;
var CACHE_TTL_MS = 6 * 3600 * 1000;
var FETCH_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";

var MIRROR_BASES = {
  pages: "https://" + REPO_OWNER + ".github.io/" + REPO_NAME + "/dist/awards",
  fastly: "https://fastly.jsdelivr.net/gh/" + REPO_OWNER + "/" + REPO_NAME + "@main/dist/awards",
  cdn: "https://cdn.jsdelivr.net/gh/" + REPO_OWNER + "/" + REPO_NAME + "@main/dist/awards",
  raw: "https://raw.githubusercontent.com/" + REPO_OWNER + "/" + REPO_NAME + "/main/dist/awards"
};

function getBaseList(dataMirror) {
  if (dataMirror && MIRROR_BASES[dataMirror]) {
    return [MIRROR_BASES[dataMirror]];
  }
  return [MIRROR_BASES.pages, MIRROR_BASES.fastly, MIRROR_BASES.cdn, MIRROR_BASES.raw];
}

function readCache(key) {
  try {
    var raw = Widget.storage.get(key);
    if (!raw) return null;
    var obj = typeof raw === "string" ? JSON.parse(raw) : raw;
    if (obj && Array.isArray(obj.data) && (Date.now() - Number(obj.ts || 0)) < CACHE_TTL_MS) {
      return obj.data;
    }
  } catch (e) {
    // ignore
  }
  return null;
}

function writeCache(key, data) {
  try {
    Widget.storage.set(key, JSON.stringify({ ts: Date.now(), data: data }));
  } catch (e) {
    // ignore oversized cache
  }
}

async function fetchAwardData(awardId, dataMirror) {
  var cacheKey = "rex_award_" + awardId + "_v1";
  var cached = readCache(cacheKey);
  if (cached) return cached;

  var bases = getBaseList(dataMirror);
  var lastErr = null;
  for (var i = 0; i < bases.length; i++) {
    var url = bases[i] + "/" + awardId + ".json";
    try {
      var resp = await Widget.http.request({
        url: url,
        method: "GET",
        timeout: 8,
        headers: {
          "User-Agent": FETCH_UA,
          "Accept": "application/json"
        }
      });
      var data = resp.data;
      if (typeof data === "string") {
        data = JSON.parse(data);
      }
      if (Array.isArray(data)) {
        writeCache(cacheKey, data);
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
    try {
      var rows = await fetchAwardData(aid, dataMirror);
      for (var j = 0; j < rows.length; j++) {
        var r = rows[j];
        all.push({
          awardId: aid,
          awardName: AWARD_NAMES[aid] || aid,
          awardShort: AWARD_SHORT[aid] || aid,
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

function queryAndFormat(records, opts) {
  var targetYear = normalizeYearFilter(opts.year);
  var catExact = opts.categoryExact && opts.categoryExact !== "ALL" ? String(opts.categoryExact) : "";
  var catKw = String(opts.categoryKeyword || "").trim().toLowerCase();
  var textKw = String(opts.textKeyword || "").trim().toLowerCase();
  var mergeSame = opts.mergeSame !== "off";

  var filtered = records.filter(function (r) {
    if (!r.id || !r.t) return false;
    if (targetYear && r.y !== targetYear) return false;
    if (catExact && r.c !== catExact) return false;
    if (catKw && r.cn.toLowerCase().indexOf(catKw) === -1 && r.c.toLowerCase().indexOf(catKw) === -1) return false;
    if (textKw) {
      var hay = (r.t + " " + r.awardName + " " + r.cn + " " + r.y).toLowerCase();
      if (hay.indexOf(textKw) === -1) return false;
    }
    return true;
  });

  filtered.sort(function (a, b) {
    if (a.y !== b.y) return b.y - a.y;
    if (a.awardId !== b.awardId) return a.awardId.localeCompare(b.awardId);
    return a.t.localeCompare(b.t, "zh-CN");
  });

  var items = [];
  if (mergeSame) {
    var grouped = {};
    var order = [];
    for (var i = 0; i < filtered.length; i++) {
      var r = filtered[i];
      var key = r.y + "|" + r.awardId + "|" + r.m + "|" + r.id;
      if (!grouped[key]) {
        grouped[key] = {
          y: r.y,
          awardId: r.awardId,
          awardName: r.awardName,
          awardShort: r.awardShort,
          t: r.t,
          m: r.m,
          id: r.id,
          prizes: []
        };
        order.push(key);
      }
      if (grouped[key].prizes.indexOf(r.cn) === -1) {
        grouped[key].prizes.push(r.cn);
      }
    }
    for (var k = 0; k < order.length; k++) {
      var g = grouped[order[k]];
      var prizeText = g.prizes.join(" / ");
      items.push({
        id: g.id,
        type: "tmdb",
        mediaType: g.m,
        title: g.t,
        subtitle: g.y + " · " + g.awardShort + " · " + prizeText,
        genreTitle: g.awardName,
        releaseDate: g.y + "-01-01",
        description: g.y + "年 " + g.awardName + " 获奖：" + prizeText
      });
    }
  } else {
    for (var j = 0; j < filtered.length; j++) {
      var row = filtered[j];
      items.push({
        id: row.id,
        type: "tmdb",
        mediaType: row.m,
        title: row.t,
        subtitle: row.y + " · " + row.awardShort + " · " + row.cn,
        genreTitle: row.awardName,
        releaseDate: row.y + "-01-01",
        description: row.y + "年 " + row.awardName + " 获奖：" + row.cn
      });
    }
  }

  var page = Number(opts.page) || 1;
  if (page < 1) page = 1;
  var start = (page - 1) * PAGE_SIZE;
  if (start >= items.length) return [];
  return items.slice(start, start + PAGE_SIZE);
}

async function loadBrowse(params) {
  var p = params || {};
  var award = String(p.award || "ALL");
  var ids = award === "ALL" ? ALL_AWARD_IDS : [award];
  var rows = await fetchAwardsList(ids, p.dataMirror);
  return queryAndFormat(rows, {
    year: p.year,
    categoryKeyword: p.category,
    mergeSame: p.mergeSame,
    page: p.page
  });
}

async function loadOscars(params) {
  var p = params || {};
  var rows = await fetchAwardsList(["oscars"], p.dataMirror);
  return queryAndFormat(rows, {
    year: p.year,
    categoryExact: p.category,
    mergeSame: p.mergeSame,
    page: p.page
  });
}

async function loadEmmy(params) {
  var p = params || {};
  var rows = await fetchAwardsList(["emmy"], p.dataMirror);
  return queryAndFormat(rows, {
    year: p.year,
    categoryExact: p.category,
    mergeSame: p.mergeSame,
    page: p.page
  });
}

async function loadBafta(params) {
  var p = params || {};
  var rows = await fetchAwardsList(["bafta"], p.dataMirror);
  return queryAndFormat(rows, {
    year: p.year,
    categoryExact: p.category,
    mergeSame: p.mergeSame,
    page: p.page
  });
}

async function loadGoldenGlobe(params) {
  var p = params || {};
  var rows = await fetchAwardsList(["golden_globe"], p.dataMirror);
  return queryAndFormat(rows, {
    year: p.year,
    categoryExact: p.category,
    mergeSame: p.mergeSame,
    page: p.page
  });
}

async function loadFestivals(params) {
  var p = params || {};
  var award = String(p.award || "ALL");
  var ids = award === "ALL" ? ["cannes", "venice", "berlin"] : [award];
  var rows = await fetchAwardsList(ids, p.dataMirror);
  return queryAndFormat(rows, {
    year: p.year,
    categoryKeyword: p.category,
    mergeSame: p.mergeSame,
    page: p.page
  });
}

async function loadChineseAwards(params) {
  var p = params || {};
  var award = String(p.award || "ALL");
  var ids = award === "ALL" ? ["golden_horse", "hkfa", "golden_rooster"] : [award];
  var rows = await fetchAwardsList(ids, p.dataMirror);
  return queryAndFormat(rows, {
    year: p.year,
    categoryKeyword: p.category,
    mergeSame: p.mergeSame,
    page: p.page
  });
}

async function loadGuildCritics(params) {
  var p = params || {};
  var award = String(p.award || "ALL");
  var ids = award === "ALL" ? ["critics_choice", "sag"] : [award];
  var rows = await fetchAwardsList(ids, p.dataMirror);
  return queryAndFormat(rows, {
    year: p.year,
    categoryKeyword: p.category,
    mergeSame: p.mergeSame,
    page: p.page
  });
}

async function search(params) {
  var p = params || {};
  var kw = String(p.keyword || "").trim();
  if (!kw) return [];
  var rows = await fetchAwardsList(ALL_AWARD_IDS, p.dataMirror);
  return queryAndFormat(rows, {
    textKeyword: kw,
    mergeSame: p.mergeSame,
    page: p.page
  });
}
