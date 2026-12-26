var WidgetMetadata = {
  id: "com.muyang.iptv.weishi",
  title: "同步卫视 · 央视 IPTV",
  version: "1.6.0",
  requiredVersion: "0.0.9",
  contentType: "video",
  description: "中国大陆同步卫视与央视 IPTV 直播模块：多源巡检去死链、极简无框双比例台标封面、精简直播源命名（直播源1/2/3）、自定义 M3U/TXT 订阅与详情页 EPG 实时节目单。",
  author: "muyang13140101-a11y",
  site: "https://github.com/muyang13140101-a11y/rex-iptv",
  iconurl: "https://muyang13140101-a11y.github.io/rex-iptv/dist/covers/default_cctv_p.jpg?v=20261226v2",
  detailCacheDuration: 120,
  continuousPlay: false,
  globalParams: [
    {
      name: "sourcePreset",
      title: "内置直播源",
      type: "enumeration",
      description: "开箱即用，tvOS 无需打字；自动按国内直连 / CDN 镜像回退",
      enumOptions: [
        { title: "自动聚合源 · 卫视+央视（推荐）", value: "auto_weishi" },
        { title: "自动聚合源 · 全部频道", value: "auto_all" },
        { title: "国内双栈源 · vbskycn（直连）", value: "vbskycn" },
        { title: "国内 IPv4 源 · suxuang", value: "suxuang" },
        { title: "国际公开源 · iptv-org 中国", value: "iptv_org" },
        { title: "实时多源合并（vbskycn + suxuang + iptv-org）", value: "merge_public" }
      ]
    },
    {
      name: "coverMirror",
      title: "封面图源（双比例防空白）",
      type: "enumeration",
      description: "自动为竖卡提供 2:3/9:16 精制海报、为横卡/详情提供 16:9 背景",
      enumOptions: [
        { title: "自动跟随可用镜像（推荐）", value: "auto" },
        { title: "GitHub Pages 直连", value: "pages" },
        { title: "Fastly jsDelivr CDN", value: "fastly" },
        { title: "Gcore jsDelivr CDN", value: "gcore" },
        { title: "jsDelivr 主节点 CDN", value: "cdn" },
        { title: "使用订阅源原始台标", value: "upstream" }
      ]
    },
    {
      name: "customUrls",
      title: "自定义订阅链接",
      type: "input",
      value: "",
      description: "可选，支持 M3U / M3U8 / 国内 TXT 格式，多条链接可用换行或逗号分隔",
      placeholders: [{ title: "留空则使用上方内置直播源", value: "" }]
    },
    {
      name: "customMode",
      title: "自定义源模式",
      type: "enumeration",
      description: "仅当上方填写了自定义订阅链接时生效",
      enumOptions: [
        { title: "替换内置源（仅用自定义源）", value: "replace" },
        { title: "与内置源合并去重", value: "merge" }
      ]
    },
    {
      name: "ipMode",
      title: "网络协议策略",
      type: "enumeration",
      description: "纯 IPv4 宽带建议选「仅保留 IPv4」",
      enumOptions: [
        { title: "IPv4 优先（保留 IPv6 作备用线路）", value: "ipv4_first" },
        { title: "仅保留 IPv4", value: "ipv4_only" },
        { title: "保留全部线路（不按协议重排）", value: "all" }
      ]
    },
    {
      name: "playerPref",
      title: "播放器内核（四端适配）",
      type: "enumeration",
      description: "iOS 推荐内置播放器(app)，对国内 HTTP/HLS 直播流和自定义请求头兼容性最好",
      enumOptions: [
        { title: "内置播放器 app（iOS/全端最稳，推荐）", value: "app" },
        { title: "智能适配（.m3u8 系统 / 其余软解）", value: "auto" },
        { title: "强制系统播放器 (system)", value: "system" }
      ]
    },
    {
      name: "enableEpg",
      title: "详情页 EPG 节目单",
      type: "enumeration",
      description: "打开频道详情时显示正在播出与今日节目表",
      enumOptions: [
        { title: "开启（默认）", value: "on" },
        { title: "关闭（极速加载）", value: "off" }
      ]
    },
    {
      name: "epgApiBase",
      title: "自定义 EPG 接口",
      type: "input",
      value: "",
      description: "可选，兼容 DIYP JSON 接口（默认 https://epg.112114.xyz/）",
      placeholders: [{ title: "https://epg.112114.xyz/", value: "" }]
    },
    {
      name: "customUserAgent",
      title: "全局 User-Agent",
      type: "input",
      value: "",
      description: "可选，为所有播放线路统一附加 User-Agent 请求头",
      placeholders: [{ title: "留空则按源内声明或默认", value: "" }]
    },
    {
      name: "customReferer",
      title: "全局 Referer",
      type: "input",
      value: "",
      description: "可选，为所有播放线路统一附加 Referer 请求头",
      placeholders: [{ title: "留空则按源内声明", value: "" }]
    }
  ],
  modules: [
    {
      id: "weishi",
      title: "卫视直播",
      subtitle: "各大省级卫视同步直播（多线路）",
      functionName: "loadWeishi",
      type: "video",
      cacheDuration: 1800,
      params: [{ name: "page", title: "页码", type: "page" }],
      editActions: [
        { id: "refresh_sources", title: "刷新直播源缓存", functionName: "refreshSources" }
      ]
    },
    {
      id: "cctv",
      title: "央视直播",
      subtitle: "CCTV / CGTN 央视频道",
      functionName: "loadCctv",
      type: "video",
      cacheDuration: 1800,
      params: [{ name: "page", title: "页码", type: "page" }],
      editActions: [
        { id: "refresh_sources", title: "刷新直播源缓存", functionName: "refreshSources" }
      ]
    },
    {
      id: "by_group",
      title: "全部分组",
      subtitle: "按分组浏览全部电视频道",
      functionName: "loadByGroup",
      type: "video",
      cacheDuration: 1800,
      params: [
        {
          name: "group",
          title: "频道分组",
          type: "enumeration",
          enumOptions: [
            { title: "全部频道", value: "ALL" },
            { title: "卫视频道", value: "卫视频道" },
            { title: "央视频道", value: "央视频道" },
            { title: "港澳台", value: "港澳台" },
            { title: "地方频道", value: "地方频道" },
            { title: "其他频道", value: "其他频道" }
          ]
        },
        { name: "page", title: "页码", type: "page" }
      ],
      editActions: [
        { id: "refresh_sources", title: "刷新直播源缓存", functionName: "refreshSources" }
      ]
    },
    {
      id: "favorites",
      title: "我的收藏",
      subtitle: "长按任意频道加入或移除收藏",
      functionName: "loadFavorites",
      type: "video",
      cacheDuration: 60,
      params: [],
      editActions: [
        { id: "refresh_sources", title: "刷新直播源缓存", functionName: "refreshSources" }
      ]
    },
    {
      id: "loadResource",
      title: "直播线路资源",
      subtitle: "为本模块电视频道提供多线路直播播放地址",
      functionName: "loadResource",
      type: "stream",
      cacheDuration: 0,
      params: []
    }
  ],
  search: {
    id: "search",
    title: "搜索频道",
    functionName: "search",
    params: [{ name: "page", title: "页码", type: "page" }]
  }
};

var REPO_OWNER = "muyang13140101-a11y";
var REPO_NAME = "rex-iptv";
var COVER_VERSION = "20261226v2";
var COVER_BASES = {
  pages: "https://" + REPO_OWNER + ".github.io/" + REPO_NAME + "/dist/covers",
  fastly: "https://fastly.jsdelivr.net/gh/" + REPO_OWNER + "/" + REPO_NAME + "@main/dist/covers",
  gcore: "https://gcore.jsdelivr.net/gh/" + REPO_OWNER + "/" + REPO_NAME + "@main/dist/covers",
  cdn: "https://cdn.jsdelivr.net/gh/" + REPO_OWNER + "/" + REPO_NAME + "@main/dist/covers"
};
var DEFAULT_EPG_BASE = "https://epg.112114.xyz/";
var FETCH_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36";
var CACHE_TTL_MS = 30 * 60 * 1000;
var PAGE_SIZE = 30;
var MAX_LINES_PER_CHANNEL = 10;

var STORAGE_KEYS = {
  cache: "iptv_channel_cache_v2",
  settings: "iptv_active_settings_v1",
  favorites: "iptv_favorites_v1",
  workingMirror: "iptv_working_mirror_v1"
};

var PRESET_MIRRORS = {
  auto_weishi: [
    [
      "https://" + REPO_OWNER + ".github.io/" + REPO_NAME + "/dist/weishi-cctv.m3u",
      "https://fastly.jsdelivr.net/gh/" + REPO_OWNER + "/" + REPO_NAME + "@main/dist/weishi-cctv.m3u",
      "https://gcore.jsdelivr.net/gh/" + REPO_OWNER + "/" + REPO_NAME + "@main/dist/weishi-cctv.m3u",
      "https://cdn.jsdelivr.net/gh/" + REPO_OWNER + "/" + REPO_NAME + "@main/dist/weishi-cctv.m3u",
      "https://raw.githubusercontent.com/" + REPO_OWNER + "/" + REPO_NAME + "/main/dist/weishi-cctv.m3u",
      "https://live.zbds.top/tv/iptv4.m3u"
    ]
  ],
  auto_all: [
    [
      "https://" + REPO_OWNER + ".github.io/" + REPO_NAME + "/dist/all.m3u",
      "https://fastly.jsdelivr.net/gh/" + REPO_OWNER + "/" + REPO_NAME + "@main/dist/all.m3u",
      "https://gcore.jsdelivr.net/gh/" + REPO_OWNER + "/" + REPO_NAME + "@main/dist/all.m3u",
      "https://cdn.jsdelivr.net/gh/" + REPO_OWNER + "/" + REPO_NAME + "@main/dist/all.m3u",
      "https://raw.githubusercontent.com/" + REPO_OWNER + "/" + REPO_NAME + "/main/dist/all.m3u",
      "https://live.zbds.top/tv/iptv4.m3u"
    ]
  ],
  vbskycn: [
    [
      "https://live.zbds.top/tv/iptv4.m3u",
      "https://fastly.jsdelivr.net/gh/vbskycn/iptv@master/tv/iptv4.m3u",
      "https://cdn.jsdelivr.net/gh/vbskycn/iptv@master/tv/iptv4.m3u",
      "https://raw.githubusercontent.com/vbskycn/iptv/master/tv/iptv4.m3u"
    ]
  ],
  suxuang: [
    [
      "https://fastly.jsdelivr.net/gh/suxuang/myIPTV@main/ipv4.m3u",
      "https://gcore.jsdelivr.net/gh/suxuang/myIPTV@main/ipv4.m3u",
      "https://cdn.jsdelivr.net/gh/suxuang/myIPTV@main/ipv4.m3u",
      "https://raw.githubusercontent.com/suxuang/myIPTV/main/ipv4.m3u"
    ]
  ],
  iptv_org: [
    [
      "https://iptv-org.github.io/iptv/countries/cn.m3u"
    ]
  ],
  merge_public: [
    [
      "https://live.zbds.top/tv/iptv4.m3u",
      "https://fastly.jsdelivr.net/gh/vbskycn/iptv@master/tv/iptv4.m3u",
      "https://raw.githubusercontent.com/vbskycn/iptv/master/tv/iptv4.m3u"
    ],
    [
      "https://fastly.jsdelivr.net/gh/suxuang/myIPTV@main/ipv4.m3u",
      "https://cdn.jsdelivr.net/gh/suxuang/myIPTV@main/ipv4.m3u",
      "https://raw.githubusercontent.com/suxuang/myIPTV/main/ipv4.m3u"
    ],
    [
      "https://iptv-org.github.io/iptv/countries/cn.m3u"
    ]
  ]
};

var WEISHI_ORDER = [
  "湖南卫视", "浙江卫视", "江苏卫视", "东方卫视", "北京卫视",
  "深圳卫视", "广东卫视", "安徽卫视", "山东卫视", "四川卫视",
  "湖北卫视", "河南卫视", "辽宁卫视", "天津卫视", "东南卫视",
  "黑龙江卫视", "江西卫视", "河北卫视", "重庆卫视", "贵州卫视",
  "陕西卫视", "云南卫视", "广西卫视", "吉林卫视", "山西卫视",
  "甘肃卫视", "海南卫视", "内蒙古卫视", "宁夏卫视", "青海卫视",
  "新疆卫视", "西藏卫视", "兵团卫视", "延边卫视", "三沙卫视",
  "厦门卫视", "海峡卫视", "大湾区卫视", "黄河卫视", "农林卫视",
  "康巴卫视", "安多卫视", "凤凰卫视中文台", "凤凰卫视资讯台", "凤凰卫视香港台"
];

var WEISHI_RANK = {};
for (var wi = 0; wi < WEISHI_ORDER.length; wi++) {
  WEISHI_RANK[WEISHI_ORDER[wi]] = wi;
}

var ALIAS_MAP = {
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
  "cgtn记录": "CGTN纪录"
};

var CCTV_PAY_SET = {
  "风云剧场": true, "第一剧场": true, "怀旧剧场": true, "国防军事": true,
  "兵器科技": true, "风云音乐": true, "风云足球": true, "世界地理": true,
  "文化精品": true, "电视指南": true, "央视台球": true, "高尔夫网球": true,
  "女性时尚": true, "卫生健康": true, "发现之旅": true, "老故事": true,
  "中学生": true, "央视高网": true
};

var JUNK_NAME_RE = /支持作者|更新说明|公告|公众号|微信|扫码|赞助|打赏|广告|失效|测试频道|通知|免责声明|izbds/i;
var CCTV_NUM_RE = /^CCTV[\s\-_]*(\d+K|\d+\+?)(?!\d)/i;
var IPV6_URL_RE = /^https?:\/\/\[[0-9a-fA-F:]+\]/i;

function storageReadJson(key, fallback) {
  try {
    var raw = Widget.storage.get(key);
    if (raw == null || raw === "") return fallback;
    if (typeof raw === "string") {
      try {
        return JSON.parse(raw);
      } catch (e) {
        return fallback;
      }
    }
    return raw;
  } catch (e) {
    return fallback;
  }
}

function storageWriteJson(key, value) {
  try {
    Widget.storage.set(key, JSON.stringify(value));
    return true;
  } catch (e) {
    return false;
  }
}

function readSettings(params) {
  var saved = storageReadJson(STORAGE_KEYS.settings, {});
  var base = (saved && typeof saved === "object") ? saved : {};
  var p = (params && typeof params === "object") ? params : {};
  var merged = {
    sourcePreset: String(p.sourcePreset || base.sourcePreset || "auto_weishi"),
    coverMirror: String(p.coverMirror || base.coverMirror || "auto"),
    customUrls: String(p.customUrls != null ? p.customUrls : (base.customUrls || "")).trim(),
    customMode: String(p.customMode || base.customMode || "replace"),
    ipMode: String(p.ipMode || base.ipMode || "ipv4_first"),
    playerPref: String(p.playerPref || base.playerPref || "app"),
    enableEpg: String(p.enableEpg || base.enableEpg || "on"),
    epgApiBase: String(p.epgApiBase != null ? p.epgApiBase : (base.epgApiBase || "")).trim(),
    customUserAgent: String(p.customUserAgent != null ? p.customUserAgent : (base.customUserAgent || "")).trim(),
    customReferer: String(p.customReferer != null ? p.customReferer : (base.customReferer || "")).trim()
  };
  if (params && typeof params === "object" && (p.sourcePreset != null || p.coverMirror != null || p.customUrls != null || p.ipMode != null || p.playerPref != null)) {
    storageWriteJson(STORAGE_KEYS.settings, merged);
  }
  return merged;
}

function getFavoritesMap() {
  var list = storageReadJson(STORAGE_KEYS.favorites, []);
  if (Array.isArray(list)) {
    var map = {};
    for (var i = 0; i < list.length; i++) {
      if (typeof list[i] === "string" && list[i]) map[list[i]] = true;
    }
    return map;
  }
  return {};
}

function getFavoritesList() {
  var list = storageReadJson(STORAGE_KEYS.favorites, []);
  if (Array.isArray(list)) {
    return list.filter(function (x) { return typeof x === "string" && x.length > 0; });
  }
  return [];
}

function saveFavoritesList(list) {
  storageWriteJson(STORAGE_KEYS.favorites, list);
}

function normalizeChannelName(rawName) {
  var name = String(rawName || "").trim();
  if (!name) return "";
  name = name.replace(/\[[^\]]*\]/g, "");
  name = name.replace(/（[^）]*）/g, "");
  name = name.replace(/\([^)]*(?:p|i|hd|sd|4k|8k|geo|backup|备用|高清|超清|标清|蓝光|流畅|测试)[^)]*\)/gi, "");
  name = name.replace(/【[^】]*】/g, "").trim();

  var aliasKey = name.replace(/\s+(?:hd|sd|fhd|uhd|4k|8k)$/i, "").trim().toLowerCase();
  if (ALIAS_MAP[aliasKey]) return ALIAS_MAP[aliasKey];

  var m = CCTV_NUM_RE.exec(name);
  if (m) return "CCTV" + m[1].toUpperCase();

  name = name.replace(/[\s\-_]*(?:超高清|超清|高清|标清|蓝光|流畅|极速|原画|备用\d*|线路\d*|测试\d*|FHD|UHD|HD|SD|1080P|720P|4K|8K)+$/gi, "");
  name = name.replace(/[\s\-_]+$/, "").trim();

  if (name.indexOf("CCTV-") === 0) name = "CCTV" + name.slice(5);
  if (name.indexOf("CCTV ") === 0) name = "CCTV" + name.slice(5);

  if (ALIAS_MAP[name.toLowerCase()]) return ALIAS_MAP[name.toLowerCase()];
  if (ALIAS_MAP[name]) return ALIAS_MAP[name];
  return name;
}

function classifyGroup(name, rawGroup) {
  var g = String(rawGroup || "").trim();
  if (name.indexOf("卫视") !== -1 || WEISHI_RANK[name] != null) return "卫视频道";
  if (/^CCTV/i.test(name) || /^CGTN/i.test(name) || CCTV_PAY_SET[name]) return "央视频道";
  if (/港澳台|香港|台湾|澳门/.test(g) || /翡翠|明珠|无线|TVB|ViuTV|中视|华视|台视|民视|东森|中天|三立|纬来|澳视|港台/.test(name)) {
    return "港澳台";
  }
  if (/地方|省内|北京|上海|广东|湖南|浙江|江苏|山东|四川|福建|河北|河南|辽宁|湖北|陕西/.test(g)) {
    return "地方频道";
  }
  return "其他频道";
}

function isJunkEntry(name, url) {
  if (!name || !url) return true;
  var lower = url.toLowerCase();
  if (lower.indexOf("http://") !== 0 && lower.indexOf("https://") !== 0) return true;
  if (JUNK_NAME_RE.test(name)) return true;
  if (/\.mp4(\?|$)/i.test(lower) && (lower.indexOf("bdstatic.com") !== -1 || name.indexOf("支持") !== -1 || name.indexOf("公告") !== -1)) {
    return true;
  }
  return false;
}

function parseExtinfAttrs(line) {
  var attrs = {};
  var re = /([a-zA-Z0-9_-]+)="([^"]*)"/g;
  var m;
  while ((m = re.exec(line)) !== null) {
    attrs[m[1].toLowerCase()] = m[2];
  }
  return attrs;
}

function parsePlaylistText(text, sourcePriority) {
  var rawLines = String(text || "").split(/\r?\n/);
  var items = [];
  var isM3u = false;
  for (var k = 0; k < Math.min(rawLines.length, 40); k++) {
    var probe = rawLines[k].trim();
    if (probe.indexOf("#EXTM3U") === 0 || probe.indexOf("#EXTINF") === 0) {
      isM3u = true;
      break;
    }
  }

  if (isM3u) {
    var pending = null;
    var pendingUa = "";
    var pendingRef = "";
    for (var i = 0; i < rawLines.length; i++) {
      var line = rawLines[i].trim();
      if (!line) continue;
      if (line.indexOf("#EXTINF") === 0) {
        var attrs = parseExtinfAttrs(line);
        var commaIdx = line.lastIndexOf(",");
        var displayName = commaIdx !== -1 ? line.slice(commaIdx + 1).trim() : "";
        var rawName = displayName || attrs["tvg-name"] || "";
        pendingUa = attrs["http-user-agent"] || "";
        pendingRef = attrs["http-referrer"] || attrs["http-referer"] || "";
        pending = {
          rawName: rawName,
          logo: attrs["tvg-logo"] || "",
          group: attrs["group-title"] || ""
        };
      } else if (line.indexOf("#EXTVLCOPT:") === 0) {
        var opt = line.slice(11).trim();
        var eqIdx = opt.indexOf("=");
        if (eqIdx !== -1) {
          var optKey = opt.slice(0, eqIdx).trim().toLowerCase();
          var optVal = opt.slice(eqIdx + 1).trim();
          if (optKey === "http-user-agent") pendingUa = optVal;
          else if (optKey === "http-referrer" || optKey === "http-referer") pendingRef = optVal;
        }
      } else if (line.charAt(0) === "#") {
        continue;
      } else if (pending) {
        if (!isJunkEntry(pending.rawName, line)) {
          var canonical = normalizeChannelName(pending.rawName);
          if (canonical) {
            items.push({
              name: canonical,
              group: classifyGroup(canonical, pending.group),
              logo: pending.logo,
              url: line,
              ua: pendingUa,
              ref: pendingRef,
              v6: IPV6_URL_RE.test(line),
              priority: sourcePriority
            });
          }
        }
        pending = null;
        pendingUa = "";
        pendingRef = "";
      }
    }
  } else {
    var currentGroup = "";
    for (var j = 0; j < rawLines.length; j++) {
      var txtLine = rawLines[j].trim();
      if (!txtLine || txtLine.charAt(0) === "#") continue;
      if (txtLine.slice(-8) === ",#genre#") {
        currentGroup = txtLine.slice(0, -8).trim();
        continue;
      }
      var sepIdx = txtLine.indexOf(",");
      if (sepIdx === -1) continue;
      var chRaw = txtLine.slice(0, sepIdx).trim();
      var urlParts = txtLine.slice(sepIdx + 1).split("#");
      for (var u = 0; u < urlParts.length; u++) {
        var uStr = urlParts[u].trim();
        var dollarIdx = uStr.indexOf("$");
        if (dollarIdx !== -1) uStr = uStr.slice(0, dollarIdx).trim();
        if (isJunkEntry(chRaw, uStr)) continue;
        var normName = normalizeChannelName(chRaw);
        if (normName) {
          items.push({
            name: normName,
            group: classifyGroup(normName, currentGroup),
            logo: "",
            url: uStr,
            ua: "",
            ref: "",
            v6: IPV6_URL_RE.test(uStr),
            priority: sourcePriority
          });
        }
      }
    }
  }
  return items;
}

async function fetchFirstAvailable(mirrorList) {
  var ordered = mirrorList.slice();
  var preferred = storageReadJson(STORAGE_KEYS.workingMirror, "");
  if (typeof preferred === "string" && preferred) {
    var prefIdx = ordered.indexOf(preferred);
    if (prefIdx > 0) {
      ordered.splice(prefIdx, 1);
      ordered.unshift(preferred);
    }
  }
  var lastErr = null;
  for (var i = 0; i < ordered.length; i++) {
    var url = ordered[i];
    try {
      var resp = await Widget.http.request({
        url: url,
        method: "GET",
        timeout: 4,
        decodable: false,
        headers: { "User-Agent": FETCH_UA }
      });
      var text = typeof resp.data === "string" ? resp.data : String(resp.data || "");
      if (text && text.length > 20) {
        if (ordered.length > 1) {
          storageWriteJson(STORAGE_KEYS.workingMirror, url);
        }
        return { text: text, url: url };
      }
    } catch (e) {
      lastErr = e;
      console.warn("Mirror fetch failed:", url, String(e && e.message ? e.message : e));
    }
  }
  throw new Error("直播源拉取失败：" + (lastErr && lastErr.message ? lastErr.message : "所有镜像均不可达"));
}

function parseCustomUrlList(raw) {
  if (!raw) return [];
  return raw
    .split(/[\r\n,]+/)
    .map(function (s) { return s.trim(); })
    .filter(function (s) { return /^https?:\/\//i.test(s); });
}

function channelSortComparator(a, b) {
  var groupRank = { "卫视频道": 0, "央视频道": 1, "港澳台": 2, "地方频道": 3, "其他频道": 4 };
  var ga = groupRank[a.g] != null ? groupRank[a.g] : 9;
  var gb = groupRank[b.g] != null ? groupRank[b.g] : 9;
  if (ga !== gb) return ga - gb;

  if (a.g === "卫视频道") {
    var ra = WEISHI_RANK[a.n] != null ? WEISHI_RANK[a.n] : 999;
    var rb = WEISHI_RANK[b.n] != null ? WEISHI_RANK[b.n] : 999;
    if (ra !== rb) return ra - rb;
  }

  if (a.g === "央视频道") {
    var ma = /^CCTV(\d+)(\+?)$/i.exec(a.n);
    var mb = /^CCTV(\d+)(\+?)$/i.exec(b.n);
    if (ma && mb) {
      var na = Number(ma[1]);
      var nb = Number(mb[1]);
      if (na !== nb) return na - nb;
      return (ma[2] ? 1 : 0) - (mb[2] ? 1 : 0);
    }
    if (ma && !mb) return -1;
    if (!ma && mb) return 1;
  }

  return a.n.localeCompare(b.n, "zh-CN");
}

function sortLines(lines, ipMode, preserveOrder) {
  var filtered = ipMode === "ipv4_only"
    ? lines.filter(function (l) { return !l.v6; })
    : lines.slice();

  if (ipMode === "all") return filtered;

  // For curated/probed playlists (auto_weishi / auto_all), preserve playlist order
  // within IPv4 and IPv6 buckets instead of bumping dead HTTPS URLs ahead of live HTTP ones.
  if (preserveOrder) {
    var v4 = [];
    var v6 = [];
    for (var i = 0; i < filtered.length; i++) {
      if (filtered[i].v6) v6.push(filtered[i]);
      else v4.push(filtered[i]);
    }
    return v4.concat(v6);
  }

  filtered.sort(function (a, b) {
    var v6a = a.v6 ? 1 : 0;
    var v6b = b.v6 ? 1 : 0;
    if (v6a !== v6b) return v6a - v6b;
    if (a.priority !== b.priority) return a.priority - b.priority;
    var hlsA = /\.m3u8/i.test(a.url) ? 0 : 1;
    var hlsB = /\.m3u8/i.test(b.url) ? 0 : 1;
    if (hlsA !== hlsB) return hlsA - hlsB;
    var httpsA = a.url.indexOf("https://") === 0 ? 0 : 1;
    var httpsB = b.url.indexOf("https://") === 0 ? 0 : 1;
    return httpsA - httpsB;
  });
  return filtered;
}

function utf8Bytes(str) {
  var bytes = [];
  for (var i = 0; i < str.length; i++) {
    var cp = str.charCodeAt(i);
    if (cp >= 0xd800 && cp <= 0xdbff && i + 1 < str.length) {
      var next = str.charCodeAt(i + 1);
      if (next >= 0xdc00 && next <= 0xdfff) {
        cp = ((cp - 0xd800) << 10) + (next - 0xdc00) + 0x10000;
        i++;
      }
    }
    if (cp < 0x80) {
      bytes.push(cp);
    } else if (cp < 0x800) {
      bytes.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f));
    } else if (cp < 0x10000) {
      bytes.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
    } else {
      bytes.push(
        0xf0 | (cp >> 18),
        0x80 | ((cp >> 12) & 0x3f),
        0x80 | ((cp >> 6) & 0x3f),
        0x80 | (cp & 0x3f)
      );
    }
  }
  return bytes;
}

function channelHashHex(name) {
  var bytes = utf8Bytes(String(name || ""));
  var h = 0x811c9dc5;
  for (var i = 0; i < bytes.length; i++) {
    h ^= bytes[i];
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  var hex = h.toString(16);
  while (hex.length < 8) hex = "0" + hex;
  return hex;
}

function resolveCoverBase(settings) {
  var mode = String((settings && settings.coverMirror) || "auto");
  if (mode === "pages") return COVER_BASES.pages;
  if (mode === "fastly") return COVER_BASES.fastly;
  if (mode === "gcore") return COVER_BASES.gcore;
  if (mode === "cdn") return COVER_BASES.cdn;

  // Auto mode: match whichever mirror succeeded on this device's network
  var working = storageReadJson(STORAGE_KEYS.workingMirror, "");
  if (typeof working === "string") {
    if (working.indexOf("fastly.jsdelivr.net") !== -1) return COVER_BASES.fastly;
    if (working.indexOf("gcore.jsdelivr.net") !== -1) return COVER_BASES.gcore;
    if (working.indexOf("cdn.jsdelivr.net") !== -1) return COVER_BASES.cdn;
    if (working.indexOf(".github.io/") !== -1) return COVER_BASES.pages;
  }
  return COVER_BASES.pages;
}

function buildLogoUrl(name, group, upstreamLogo) {
  if (upstreamLogo && /^https?:\/\//i.test(upstreamLogo)) {
    return upstreamLogo;
  }
  return "";
}

function resolveChannelCovers(ch, settings) {
  var mode = String((settings && settings.coverMirror) || "auto");
  var rawLogo = String((ch && ch.l) || "");
  if (mode === "upstream" && rawLogo && /^https?:\/\//i.test(rawLogo)) {
    return { portrait: rawLogo, landscape: rawLogo };
  }

  var base = resolveCoverBase(settings);
  var ver = "?v=" + COVER_VERSION;
  // If playlist already specifies a self-hosted cover filename (c_<hex>.jpg or default_*.jpg)
  var hostedMatch = /\/dist\/covers\/([a-zA-Z0-9_.-]+)\.jpg(?:\?|$)/i.exec(rawLogo);
  if (hostedMatch) {
    var stem = hostedMatch[1];
    if (stem.indexOf("c_") === 0) {
      var hashPart = stem.slice(2);
      return {
        portrait: base + "/p_" + hashPart + ".jpg" + ver,
        landscape: base + "/c_" + hashPart + ".jpg" + ver
      };
    }
    if (stem.indexOf("default_") === 0) {
      var defBase = stem.replace(/_p$/, "");
      return {
        portrait: base + "/" + defBase + "_p.jpg" + ver,
        landscape: base + "/" + defBase + ".jpg" + ver
      };
    }
    return { portrait: base + "/" + stem + ".jpg" + ver, landscape: base + "/" + stem + ".jpg" + ver };
  }

  // For CCTV & satellite TV channels from third-party/custom M3U, map to deterministic dual-aspect covers
  if (ch.g === "卫视频道" || ch.g === "央视频道") {
    var h = channelHashHex(ch.n);
    return {
      portrait: base + "/p_" + h + ".jpg" + ver,
      landscape: base + "/c_" + h + ".jpg" + ver
    };
  }

  if (rawLogo && /^https?:\/\//i.test(rawLogo) && rawLogo.indexOf("fanmingming.cn") === -1) {
    return { portrait: rawLogo, landscape: rawLogo };
  }
  return {
    portrait: base + "/default_tv_p.jpg" + ver,
    landscape: base + "/default_tv.jpg" + ver
  };
}

function makeSourceSignature(settings) {
  return [
    settings.sourcePreset,
    settings.customUrls,
    settings.customMode,
    settings.ipMode
  ].join("|");
}

async function loadAllChannels(settings, forceRefresh) {
  var sig = makeSourceSignature(settings);
  if (!forceRefresh) {
    var cached = storageReadJson(STORAGE_KEYS.cache, null);
    if (
      cached &&
      cached.signature === sig &&
      Array.isArray(cached.channels) &&
      cached.channels.length > 0 &&
      (Date.now() - Number(cached.fetchedAt || 0)) < CACHE_TTL_MS
    ) {
      return cached.channels;
    }
  }

  var customList = parseCustomUrlList(settings.customUrls);
  var fetchGroups = [];

  if (customList.length > 0) {
    for (var c = 0; c < customList.length; c++) {
      fetchGroups.push([customList[c]]);
    }
    if (settings.customMode === "merge") {
      var presetGroups = PRESET_MIRRORS[settings.sourcePreset] || PRESET_MIRRORS.auto_weishi;
      for (var p = 0; p < presetGroups.length; p++) {
        fetchGroups.push(presetGroups[p]);
      }
    }
  } else {
    fetchGroups = PRESET_MIRRORS[settings.sourcePreset] || PRESET_MIRRORS.auto_weishi;
  }

  var rawItems = [];
  var errors = [];

  for (var idx = 0; idx < fetchGroups.length; idx++) {
    try {
      var res = await fetchFirstAvailable(fetchGroups[idx]);
      var parsed = parsePlaylistText(res.text, idx);
      for (var r = 0; r < parsed.length; r++) {
        rawItems.push(parsed[r]);
      }
      console.log("Loaded playlist:", res.url, "entries:", parsed.length);
    } catch (err) {
      errors.push(String(err && err.message ? err.message : err));
    }
  }

  if (rawItems.length === 0) {
    throw new Error("未能加载任何直播频道，请检查网络或切换内置源。" + (errors.length ? " 详情：" + errors[0] : ""));
  }

  var map = {};
  for (var i = 0; i < rawItems.length; i++) {
    var it = rawItems[i];
    if (!map[it.name]) {
      map[it.name] = {
        n: it.name,
        g: it.group,
        l: it.logo,
        urlSet: {},
        lines: []
      };
    } else {
      if ((map[it.name].g === "其他频道" || map[it.name].g === "地方频道") && (it.group === "卫视频道" || it.group === "央视频道" || it.group === "港澳台")) {
        map[it.name].g = it.group;
      }
      if (!map[it.name].l && it.logo) {
        map[it.name].l = it.logo;
      }
    }
    if (!map[it.name].urlSet[it.url]) {
      map[it.name].urlSet[it.url] = true;
      map[it.name].lines.push({
        url: it.url,
        ua: it.ua,
        ref: it.ref,
        v6: it.v6,
        priority: it.priority
      });
    }
  }

  var useProbedOrder = (customList.length === 0) && (settings.sourcePreset === "auto_weishi" || settings.sourcePreset === "auto_all");
  var channels = [];
  var names = Object.keys(map);
  for (var j = 0; j < names.length; j++) {
    var entry = map[names[j]];
    var sortedLines = sortLines(entry.lines, settings.ipMode, useProbedOrder).slice(0, MAX_LINES_PER_CHANNEL);
    if (sortedLines.length === 0) continue;
    var compactLines = sortedLines.map(function (ln) {
      return [ln.url, ln.ua || "", ln.ref || "", ln.v6 ? 1 : 0];
    });
    channels.push({
      n: entry.n,
      g: entry.g,
      l: buildLogoUrl(entry.n, entry.g, entry.l),
      u: compactLines
    });
  }

  channels.sort(channelSortComparator);

  if (!storageWriteJson(STORAGE_KEYS.cache, {
    signature: sig,
    fetchedAt: Date.now(),
    channels: channels
  })) {
    console.warn("Skip saving oversized channel cache");
  }

  return channels;
}

function resolvePlayerType(url, playerPref) {
  if (playerPref === "system") return "system";
  if (playerPref === "app") return "app";
  return /\.m3u8(\?|$)/i.test(String(url || "")) ? "system" : "app";
}

function buildHeaders(lineUa, lineRef, settings, streamUrl) {
  var headers = {};
  var ua = settings.customUserAgent || lineUa || "";
  var ref = settings.customReferer || lineRef || "";
  if (ua) headers["User-Agent"] = ua;
  if (ref) headers["Referer"] = ref;
  if (streamUrl && /\.flv(\?|$)/i.test(String(streamUrl))) {
    headers["X-Forward-Skip-Redirect-Probe"] = "1";
  }
  return Object.keys(headers).length > 0 ? headers : null;
}

function makeChannelLink(channelName) {
  return "rex-iptv://channel/" + encodeURIComponent(channelName);
}

function parseChannelLink(link) {
  var prefix = "rex-iptv://channel/";
  if (typeof link !== "string" || link.indexOf(prefix) !== 0) return "";
  var rest = link.slice(prefix.length);
  var qIdx = rest.indexOf("?");
  if (qIdx !== -1) rest = rest.slice(0, qIdx);
  try {
    return decodeURIComponent(rest);
  } catch (e) {
    return rest;
  }
}

function parseLineQuery(str) {
  if (typeof str !== "string") return 0;
  var m = /[?&](?:line|episode)=(\d+)/i.exec(str);
  return m ? (Number(m[1]) || 0) : 0;
}

function toListItem(ch, settings, favMap) {
  var primary = ch.u[0];
  var primaryUrl = primary[0];
  var primaryHeaders = buildHeaders(primary[1], primary[2], settings, primaryUrl);
  var covers = resolveChannelCovers(ch, settings);
  var link = makeChannelLink(ch.n);
  var isFav = Boolean(favMap[ch.n]);
  var v4Count = 0;
  var v6Count = 0;
  for (var i = 0; i < ch.u.length; i++) {
    if (ch.u[i][3]) v6Count++;
    else v4Count++;
  }
  var protoHint = v4Count > 0 && v6Count > 0 ? "IPv4/IPv6" : (v6Count > 0 ? "IPv6" : "IPv4");
  var subtitle = ch.g + " · " + ch.u.length + "个直播源 · " + protoHint;

  var item = {
    id: link,
    type: "url",
    mediaType: "tv",
    title: ch.n,
    subtitle: subtitle,
    description: subtitle,
    genreTitle: ch.g,
    coverUrl: covers.portrait,
    posterPath: covers.portrait,
    detailPoster: covers.portrait,
    backdropPath: covers.landscape,
    videoUrl: primaryUrl,
    playerType: resolvePlayerType(primaryUrl, settings.playerPref),
    link: link,
    actions: [
      {
        id: "toggle_favorite",
        title: isFav ? "取消频道收藏" : "加入我的收藏",
        functionName: "toggleFavorite"
      }
    ]
  };
  if (primaryHeaders) {
    item.customHeaders = primaryHeaders;
  }
  return item;
}

function paginate(list, pageParam) {
  var page = Number(pageParam) || 1;
  if (page < 1) page = 1;
  var start = (page - 1) * PAGE_SIZE;
  if (start >= list.length) return [];
  return list.slice(start, start + PAGE_SIZE);
}

function getBeijingDateAndTime() {
  var now = new Date(Date.now() + 8 * 3600 * 1000);
  var y = now.getUTCFullYear();
  var m = String(now.getUTCMonth() + 1).padStart(2, "0");
  var d = String(now.getUTCDate()).padStart(2, "0");
  var hh = String(now.getUTCHours()).padStart(2, "0");
  var mm = String(now.getUTCMinutes()).padStart(2, "0");
  return {
    date: y + "-" + m + "-" + d,
    time: hh + ":" + mm
  };
}

function buildEpgQueryCandidates(channelName) {
  if (channelName === "凤凰卫视中文台") return ["凤凰中文"];
  if (channelName === "凤凰卫视资讯台") return ["凤凰资讯"];
  if (channelName === "凤凰卫视香港台") return ["凤凰香港"];
  if (/^CCTV(\d+)$/i.test(channelName)) {
    return ["CCTV-" + channelName.slice(4)];
  }
  return [channelName];
}

async function fetchChannelEpg(channelName, settings) {
  if (settings.enableEpg === "off") return null;
  var base = settings.epgApiBase || DEFAULT_EPG_BASE;
  var sep = base.indexOf("?") === -1 ? "?" : "&";
  var bj = getBeijingDateAndTime();
  var candidates = buildEpgQueryCandidates(channelName);

  for (var i = 0; i < candidates.length; i++) {
    var url = base + sep + "ch=" + encodeURIComponent(candidates[i]) + "&date=" + encodeURIComponent(bj.date);
    try {
      var resp = await Widget.http.request({
        url: url,
        method: "GET",
        timeout: 3,
        headers: {
          "User-Agent": FETCH_UA,
          "Accept": "application/json"
        }
      });
      var data = resp.data;
      if (typeof data === "string") {
        try {
          data = JSON.parse(data);
        } catch (parseErr) {
          data = null;
        }
      }
      if (data && Array.isArray(data.epg_data) && data.epg_data.length > 0) {
        return {
          date: data.date || bj.date,
          nowTime: bj.time,
          programs: data.epg_data
        };
      }
    } catch (e) {
      console.warn("EPG request failed:", url, String(e && e.message ? e.message : e));
    }
  }
  return null;
}

function formatEpgSummary(epg) {
  if (!epg || !Array.isArray(epg.programs) || epg.programs.length === 0) {
    return { nowText: "", descText: "" };
  }
  var nowTime = epg.nowTime;
  var currentIdx = -1;
  for (var i = 0; i < epg.programs.length; i++) {
    var prog = epg.programs[i];
    if (!prog || !prog.start || !prog.end) continue;
    if (prog.start <= nowTime && nowTime < prog.end) {
      currentIdx = i;
      break;
    }
  }

  var nowText = "";
  var lines = ["【今日节目单 · " + epg.date + " 北京时间】"];
  if (currentIdx !== -1) {
    var cur = epg.programs[currentIdx];
    nowText = "正在播出：" + cur.title + " (" + cur.start + "-" + cur.end + ")";
    lines.push("▶ 正在播出：" + cur.start + "-" + cur.end + "  " + cur.title);
    if (currentIdx + 1 < epg.programs.length) {
      var next = epg.programs[currentIdx + 1];
      lines.push("⏭ 即将播出：" + next.start + "-" + next.end + "  " + next.title);
    }
    lines.push("");
    var startIdx = Math.max(0, currentIdx - 1);
    var endIdx = Math.min(epg.programs.length, currentIdx + 12);
    for (var j = startIdx; j < endIdx; j++) {
      var p = epg.programs[j];
      var prefix = j === currentIdx ? "● " : "  ";
      lines.push(prefix + p.start + "-" + p.end + "  " + p.title);
    }
  } else {
    var limit = Math.min(epg.programs.length, 15);
    for (var k = 0; k < limit; k++) {
      var item = epg.programs[k];
      lines.push("  " + item.start + "-" + item.end + "  " + item.title);
    }
  }

  return {
    nowText: nowText,
    descText: lines.join("\n")
  };
}

function describeLineName(index) {
  return "直播源" + (index + 1);
}

function describeLineTag(lineArr, index) {
  return "直播源" + (index + 1);
}

async function loadWeishi(params) {
  var settings = readSettings(params);
  var channels = await loadAllChannels(settings, false);
  var filtered = channels.filter(function (ch) { return ch.g === "卫视频道"; });
  var favMap = getFavoritesMap();
  return paginate(filtered, params && params.page).map(function (ch) {
    return toListItem(ch, settings, favMap);
  });
}

async function loadCctv(params) {
  var settings = readSettings(params);
  var channels = await loadAllChannels(settings, false);
  var filtered = channels.filter(function (ch) { return ch.g === "央视频道"; });
  var favMap = getFavoritesMap();
  return paginate(filtered, params && params.page).map(function (ch) {
    return toListItem(ch, settings, favMap);
  });
}

async function loadByGroup(params) {
  var settings = readSettings(params);
  var channels = await loadAllChannels(settings, false);
  var targetGroup = String((params && params.group) || "ALL");
  var filtered = targetGroup === "ALL"
    ? channels
    : channels.filter(function (ch) { return ch.g === targetGroup; });
  var favMap = getFavoritesMap();
  return paginate(filtered, params && params.page).map(function (ch) {
    return toListItem(ch, settings, favMap);
  });
}

async function loadFavorites(params) {
  var settings = readSettings(params);
  var favList = getFavoritesList();
  if (favList.length === 0) return [];
  var channels = await loadAllChannels(settings, false);
  var byName = {};
  for (var i = 0; i < channels.length; i++) {
    byName[channels[i].n] = channels[i];
  }
  var favMap = getFavoritesMap();
  var out = [];
  for (var j = 0; j < favList.length; j++) {
    var ch = byName[favList[j]];
    if (ch) out.push(toListItem(ch, settings, favMap));
  }
  return out;
}

async function search(params) {
  var keyword = String((params && params.keyword) || "").trim().toLowerCase();
  if (!keyword) return [];
  var settings = readSettings(params);
  var channels = await loadAllChannels(settings, false);
  var matched = channels.filter(function (ch) {
    return ch.n.toLowerCase().indexOf(keyword) !== -1 || ch.g.toLowerCase().indexOf(keyword) !== -1;
  });
  var favMap = getFavoritesMap();
  return paginate(matched, params && params.page).map(function (ch) {
    return toListItem(ch, settings, favMap);
  });
}

async function loadDetail(link) {
  var channelName = parseChannelLink(link);
  if (!channelName) {
    throw new Error("无法识别的频道链接：" + String(link || ""));
  }

  var settings = readSettings(null);
  var channels = await loadAllChannels(settings, false);
  var channel = null;
  for (var i = 0; i < channels.length; i++) {
    if (channels[i].n === channelName) {
      channel = channels[i];
      break;
    }
  }
  if (!channel) {
    throw new Error("当前订阅源中未找到频道：" + channelName);
  }

  var covers = resolveChannelCovers(channel, settings);
  var canonicalLink = makeChannelLink(channel.n);
  var requestedLine = parseLineQuery(link);

  // Leaf episode link (e.g. rex-iptv://channel/湖南卫视?line=2): return single playable item directly
  if (requestedLine >= 1 && requestedLine <= channel.u.length) {
    var pickedLn = channel.u[requestedLine - 1];
    var pickedUrl = pickedLn[0];
    var pickedHeaders = buildHeaders(pickedLn[1], pickedLn[2], settings, pickedUrl);
    var leafLink = canonicalLink + "?line=" + requestedLine;
    var leaf = {
      id: leafLink,
      type: "url",
      link: leafLink,
      title: describeLineName(requestedLine - 1),
      description: channel.n,
      coverUrl: covers.landscape,
      posterPath: covers.landscape,
      backdropPath: covers.landscape,
      videoUrl: pickedUrl,
      playerType: resolvePlayerType(pickedUrl, settings.playerPref)
    };
    if (pickedHeaders) {
      leaf.customHeaders = pickedHeaders;
    }
    return leaf;
  }

  var epg = await fetchChannelEpg(channel.n, settings);
  var epgInfo = formatEpgSummary(epg);

  var episodeItems = channel.u.map(function (ln, idx) {
    var lineLink = canonicalLink + "?line=" + (idx + 1);
    var epUrl = ln[0];
    var epHeaders = buildHeaders(ln[1], ln[2], settings, epUrl);
    var ep = {
      id: lineLink,
      type: "url",
      link: lineLink,
      title: describeLineName(idx),
      description: channel.n,
      coverUrl: covers.landscape,
      posterPath: covers.landscape,
      backdropPath: covers.landscape,
      coverRatio: 1.77,
      videoUrl: epUrl,
      playerType: resolvePlayerType(epUrl, settings.playerPref)
    };
    if (epHeaders) {
      ep.customHeaders = epHeaders;
    }
    return ep;
  });

  var favMap = getFavoritesMap();
  var relatedItems = [];
  for (var r = 0; r < channels.length && relatedItems.length < 8; r++) {
    if (channels[r].g === channel.g && channels[r].n !== channel.n) {
      relatedItems.push(toListItem(channels[r], settings, favMap));
    }
  }

  var primary = channel.u[0];
  var primaryHeaders = buildHeaders(primary[1], primary[2], settings, primary[0]);
  var baseDesc = "分组：" + channel.g + " | 可用直播源：" + channel.u.length + " 条（若卡顿或模糊，请切换其他直播源）";
  var fullDesc = epgInfo.descText ? (epgInfo.descText + "\n\n" + baseDesc) : baseDesc;

  var detail = {
    id: canonicalLink,
    type: "url",
    mediaType: "tv",
    link: canonicalLink,
    title: channel.n,
    subtitle: epgInfo.nowText || (channel.g + " · " + channel.u.length + "个直播源"),
    description: fullDesc,
    genreTitle: channel.g,
    coverUrl: covers.portrait,
    posterPath: covers.portrait,
    detailPoster: covers.portrait,
    backdropPath: covers.landscape,
    videoUrl: primary[0],
    playerType: resolvePlayerType(primary[0], settings.playerPref),
    episodeItems: episodeItems,
    relatedItems: relatedItems,
    actions: [
      {
        id: "toggle_favorite",
        title: favMap[channel.n] ? "取消频道收藏" : "加入我的收藏",
        functionName: "toggleFavorite"
      }
    ]
  };
  if (primaryHeaders) {
    detail.customHeaders = primaryHeaders;
  }
  return detail;
}

function parseResourceTarget(params) {
  var p = (params && typeof params === "object") ? params : {};
  var preferredLine = Number(p.episode) || 0;
  var channelName = "";

  var rawLink = String(p.link || "").trim();
  if (rawLink.indexOf("rex-iptv://channel/") === 0) {
    channelName = parseChannelLink(rawLink);
    var linkLine = parseLineQuery(rawLink);
    if (linkLine > 0) preferredLine = linkLine;
  }

  var rawId = String(p.id || "").trim();
  if (rawId.indexOf("rex-iptv://channel/") === 0) {
    if (!channelName) channelName = parseChannelLink(rawId);
    var idLine = parseLineQuery(rawId);
    if (idLine > 0) preferredLine = idLine;
  } else if (!channelName && rawId.indexOf("ch:") === 0) {
    channelName = rawId.slice(3);
  } else if (rawId.indexOf("line:") === 0) {
    var rest = rawId.slice(5);
    var lastColon = rest.lastIndexOf(":");
    if (lastColon !== -1) {
      if (!channelName) channelName = rest.slice(0, lastColon);
      var parsedNo = Number(rest.slice(lastColon + 1));
      if (parsedNo > 0) preferredLine = parsedNo;
    }
  }

  if (!preferredLine && typeof p.episodeName === "string") {
    var epLineMatch = /(?:直播源|线路)\s*(\d+)/.exec(p.episodeName);
    if (epLineMatch) preferredLine = Number(epLineMatch[1]) || 0;
  }

  // Always allow exact match against our TV channel catalog via seriesName / title / name / id,
  // even if Rex's debugger or detail context pre-populated tmdbId / imdbId.
  // Non-TV movies/shows (e.g. "Fight Club") will not match any TV channel name and safely return [].
  if (!channelName) {
    var nameFields = [p.seriesName, p.title, p.name, p.keyword, rawId];
    for (var i = 0; i < nameFields.length; i++) {
      var cand = String(nameFields[i] || "").trim();
      if (!cand || /^\d+$/.test(cand) || /^tt\d+$/i.test(cand)) continue;
      cand = cand.replace(/\s*[·\-]\s*(?:直播源|线路)\s*\d+.*$/i, "").replace(/^[「『《【]+|[」』》】]+$/g, "").trim();
      var norm = normalizeChannelName(cand);
      if (norm) {
        channelName = norm;
        break;
      }
    }
  }

  return {
    channelName: channelName,
    preferredLine: preferredLine
  };
}

async function loadResource(params) {
  console.log("loadResource params:", JSON.stringify(params || {}));
  var target = parseResourceTarget(params);
  if (!target.channelName) return [];

  var settings = readSettings(params);
  var channels = await loadAllChannels(settings, false);
  var channel = null;
  for (var i = 0; i < channels.length; i++) {
    if (channels[i].n === target.channelName) {
      channel = channels[i];
      break;
    }
  }
  if (!channel || !Array.isArray(channel.u) || channel.u.length === 0) {
    return [];
  }

  var indexed = channel.u.map(function (ln, idx) {
    return { ln: ln, idx: idx };
  });

  if (target.preferredLine >= 1 && target.preferredLine <= indexed.length) {
    var picked = indexed.splice(target.preferredLine - 1, 1)[0];
    indexed.unshift(picked);
  }

  return indexed.map(function (entry) {
    var ln = entry.ln;
    var idx = entry.idx;
    var epUrl = ln[0];
    var epHeaders = buildHeaders(ln[1], ln[2], settings, epUrl);
    var streamItem = {
      name: describeLineName(idx),
      url: epUrl,
      description: channel.n,
      playerType: resolvePlayerType(epUrl, settings.playerPref)
    };
    if (epHeaders) {
      streamItem.customHeaders = epHeaders;
    }
    return streamItem;
  });
}

function toggleFavorite(params) {
  var rawId = String((params && params.itemId) || "");
  var name = "";
  if (rawId.indexOf("rex-iptv://channel/") === 0) {
    name = parseChannelLink(rawId);
  } else if (rawId.indexOf("ch:") === 0) {
    name = rawId.slice(3);
  } else {
    name = rawId;
  }
  if (!name) return { message: "未识别的频道" };

  var list = getFavoritesList();
  var idx = list.indexOf(name);
  if (idx !== -1) {
    list.splice(idx, 1);
    saveFavoritesList(list);
    return { message: "已从收藏移除：" + name, refresh: true };
  }
  list.unshift(name);
  saveFavoritesList(list);
  return { message: "已收藏频道：" + name, refresh: true };
}

async function refreshSources(params) {
  try {
    Widget.storage.remove(STORAGE_KEYS.cache);
    Widget.storage.remove(STORAGE_KEYS.workingMirror);
  } catch (e) {
    // Ignore
  }
  var settings = readSettings(params);
  var channels = await loadAllChannels(settings, true);
  return {
    message: "已刷新直播源，共加载 " + channels.length + " 个频道",
    refresh: true
  };
}
