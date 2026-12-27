var WidgetMetadata = {
  id: "com.muyang.rex.awards",
  title: "主流影视奖项",
  version: "1.5.0",
  requiredVersion: "0.0.7",
  contentType: "video",
  description: "按「奖项 → 全部历史年份 → TMDB 获奖海报（仅显示单个奖项名）」三级浏览 12 大主流影视奖项非演员类获奖作品，采用 Rex 人物/分组路由（person/peopleId）绕开播放页直达作品墙。",
  author: "muyang13140101-a11y",
  site: "https://github.com/muyang13140101-a11y/rex-iptv",
  iconurl: "https://muyang13140101-a11y.github.io/rex-iptv/dist/awards/icon.png?v=20261227a3",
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
      description: "自动通过 Rex 内置 TMDB 补全获奖影视的高清海报与中文片名",
      enumOptions: [
        { title: "开启（显示高清影视海报，推荐）", value: "on" },
        { title: "关闭（极速纯文字）", value: "off" }
      ]
    }
  ],
  modules: [
    {
      id: "awards_home",
      title: "全部奖项（三级浏览）",
      subtitle: "点击奖项 → 点击年份 → 直达获奖作品海报墙",
      functionName: "loadAwardsHome",
      type: "person",
      cacheDuration: 3600,
      params: [
        {
          name: "award",
          title: "奖项 / 层级",
          type: "enumeration",
          enumOptions: [
            { title: "第一级：全部 12 大奖项（16:9 横卡）", value: "ALL" },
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
            { title: "演员工会奖", value: "sag" }
          ]
        },
        {
          name: "year",
          title: "年份",
          type: "enumeration",
          belongTo: {
            paramName: "award",
            value: [
              "oscars", "emmy", "bafta", "golden_globe",
              "cannes", "venice", "berlin",
              "golden_horse", "hkfa", "golden_rooster",
              "critics_choice", "sag"
            ]
          },
          enumOptions: [{ title: "全部年份（16:9 横卡）", value: "ALL" }],
          dynamicOptions: { functionName: "loadHomeYearOptions", dependsOn: ["award"] }
        },
        { name: "page", title: "页码", type: "page" }
      ]
    },
    {
      id: "oscars",
      title: "奥斯卡金像奖",
      subtitle: "1929–2026 · 点击年份直达获奖海报",
      functionName: "loadEntry_oscars",
      type: "person",
      cacheDuration: 3600,
      params: [
        {
          name: "year",
          title: "年份",
          type: "enumeration",
          enumOptions: [{ title: "全部年份（16:9 横卡）", value: "ALL" }],
          dynamicOptions: { functionName: "loadYears_oscars" }
        },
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
        { name: "page", title: "页码", type: "page" }
      ]
    },
    {
      id: "emmy",
      title: "艾美奖",
      subtitle: "1955–2026 · 点击年份直达获奖海报",
      functionName: "loadEntry_emmy",
      type: "person",
      cacheDuration: 3600,
      params: [
        {
          name: "year",
          title: "年份",
          type: "enumeration",
          enumOptions: [{ title: "全部年份（16:9 横卡）", value: "ALL" }],
          dynamicOptions: { functionName: "loadYears_emmy" }
        },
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
        { name: "page", title: "页码", type: "page" }
      ]
    },
    {
      id: "bafta",
      title: "英国学院奖 (BAFTA)",
      subtitle: "1948–2026 · 电影与电视",
      functionName: "loadEntry_bafta",
      type: "person",
      cacheDuration: 3600,
      params: [
        {
          name: "year",
          title: "年份",
          type: "enumeration",
          enumOptions: [{ title: "全部年份（16:9 横卡）", value: "ALL" }],
          dynamicOptions: { functionName: "loadYears_bafta" }
        },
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
        { name: "page", title: "页码", type: "page" }
      ]
    },
    {
      id: "golden_globe",
      title: "金球奖",
      subtitle: "1944–2026 · 电影与剧集",
      functionName: "loadEntry_golden_globe",
      type: "person",
      cacheDuration: 3600,
      params: [
        {
          name: "year",
          title: "年份",
          type: "enumeration",
          enumOptions: [{ title: "全部年份（16:9 横卡）", value: "ALL" }],
          dynamicOptions: { functionName: "loadYears_golden_globe" }
        },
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
        { name: "page", title: "页码", type: "page" }
      ]
    },
    {
      id: "cannes",
      title: "戛纳电影节",
      subtitle: "1946–2027 · 金棕榈 / 评审团",
      functionName: "loadEntry_cannes",
      type: "person",
      cacheDuration: 3600,
      params: [
        {
          name: "year",
          title: "年份",
          type: "enumeration",
          enumOptions: [{ title: "全部年份（16:9 横卡）", value: "ALL" }],
          dynamicOptions: { functionName: "loadYears_cannes" }
        },
        {
          name: "category",
          title: "单个奖项",
          type: "enumeration",
          enumOptions: [
            { title: "全部奖项", value: "ALL" },
            { title: "金棕榈奖", value: "palme" },
            { title: "评审团大奖", value: "grand_prix" },
            { title: "评审团奖", value: "jury_prize" },
            { title: "最佳导演", value: "best_director" },
            { title: "最佳编剧", value: "best_screenplay" },
            { title: "金摄影机奖", value: "camera_dor" },
            { title: "一种关注大奖", value: "un_certain_regard" }
          ]
        },
        { name: "page", title: "页码", type: "page" }
      ]
    },
    {
      id: "venice",
      title: "威尼斯电影节",
      subtitle: "1937–2026 · 金狮 / 银狮",
      functionName: "loadEntry_venice",
      type: "person",
      cacheDuration: 3600,
      params: [
        {
          name: "year",
          title: "年份",
          type: "enumeration",
          enumOptions: [{ title: "全部年份（16:9 横卡）", value: "ALL" }],
          dynamicOptions: { functionName: "loadYears_venice" }
        },
        {
          name: "category",
          title: "单个奖项",
          type: "enumeration",
          enumOptions: [
            { title: "全部奖项", value: "ALL" },
            { title: "金狮奖", value: "golden_lion" },
            { title: "评审团大奖银狮", value: "grand_jury" },
            { title: "最佳导演银狮", value: "best_director" },
            { title: "评审团特别奖", value: "special_jury" }
          ]
        },
        { name: "page", title: "页码", type: "page" }
      ]
    },
    {
      id: "berlin",
      title: "柏林电影节",
      subtitle: "1951–2026 · 金熊 / 银熊",
      functionName: "loadEntry_berlin",
      type: "person",
      cacheDuration: 3600,
      params: [
        {
          name: "year",
          title: "年份",
          type: "enumeration",
          enumOptions: [{ title: "全部年份（16:9 横卡）", value: "ALL" }],
          dynamicOptions: { functionName: "loadYears_berlin" }
        },
        {
          name: "category",
          title: "单个奖项",
          type: "enumeration",
          enumOptions: [
            { title: "全部奖项", value: "ALL" },
            { title: "金熊奖", value: "golden_bear" },
            { title: "评审团大奖银熊", value: "grand_jury" },
            { title: "评审团奖银熊", value: "jury_prize" },
            { title: "最佳导演银熊", value: "best_director" },
            { title: "最佳剧本银熊", value: "screenplay" },
            { title: "最佳纪录片", value: "documentary" }
          ]
        },
        { name: "page", title: "页码", type: "page" }
      ]
    },
    {
      id: "golden_horse",
      title: "金马奖",
      subtitle: "1962–2025 · 华语电影重要奖项",
      functionName: "loadEntry_golden_horse",
      type: "person",
      cacheDuration: 3600,
      params: [
        {
          name: "year",
          title: "年份",
          type: "enumeration",
          enumOptions: [{ title: "全部年份（16:9 横卡）", value: "ALL" }],
          dynamicOptions: { functionName: "loadYears_golden_horse" }
        },
        {
          name: "category",
          title: "单个奖项",
          type: "enumeration",
          enumOptions: [
            { title: "全部奖项", value: "ALL" },
            { title: "最佳剧情片", value: "best_feature" },
            { title: "最佳导演", value: "director" },
            { title: "最佳改编剧本", value: "adapted_screenplay" },
            { title: "最佳剪辑", value: "editing" },
            { title: "最佳美术设计", value: "art_direction" },
            { title: "最佳原创电影音乐", value: "score" },
            { title: "最佳动画长片", value: "animated" },
            { title: "最佳纪录片", value: "documentary" }
          ]
        },
        { name: "page", title: "页码", type: "page" }
      ]
    },
    {
      id: "hkfa",
      title: "香港电影金像奖",
      subtitle: "1981–2023 · 最佳电影 / 导演 / 摄影",
      functionName: "loadEntry_hkfa",
      type: "person",
      cacheDuration: 3600,
      params: [
        {
          name: "year",
          title: "年份",
          type: "enumeration",
          enumOptions: [{ title: "全部年份（16:9 横卡）", value: "ALL" }],
          dynamicOptions: { functionName: "loadYears_hkfa" }
        },
        {
          name: "category",
          title: "单个奖项",
          type: "enumeration",
          enumOptions: [
            { title: "全部奖项", value: "ALL" },
            { title: "最佳电影", value: "best_film" },
            { title: "最佳导演", value: "director" },
            { title: "最佳编剧", value: "screenplay" },
            { title: "最佳摄影", value: "cinematography" },
            { title: "最佳剪辑", value: "editing" },
            { title: "最佳动作设计", value: "action" }
          ]
        },
        { name: "page", title: "页码", type: "page" }
      ]
    },
    {
      id: "golden_rooster",
      title: "中国电影金鸡奖",
      subtitle: "1980–2023 · 故事片 / 导演 / 美术片",
      functionName: "loadEntry_golden_rooster",
      type: "person",
      cacheDuration: 3600,
      params: [
        {
          name: "year",
          title: "年份",
          type: "enumeration",
          enumOptions: [{ title: "全部年份（16:9 横卡）", value: "ALL" }],
          dynamicOptions: { functionName: "loadYears_golden_rooster" }
        },
        {
          name: "category",
          title: "单个奖项",
          type: "enumeration",
          enumOptions: [
            { title: "全部奖项", value: "ALL" },
            { title: "最佳故事片", value: "best_picture" },
            { title: "最佳导演", value: "director" },
            { title: "最佳编剧", value: "screenplay" },
            { title: "最佳美术片", value: "animated" }
          ]
        },
        { name: "page", title: "页码", type: "page" }
      ]
    },
    {
      id: "critics_choice",
      title: "评论家选择奖",
      subtitle: "1996–2026 · 电影与剧集",
      functionName: "loadEntry_critics_choice",
      type: "person",
      cacheDuration: 3600,
      params: [
        {
          name: "year",
          title: "年份",
          type: "enumeration",
          enumOptions: [{ title: "全部年份（16:9 横卡）", value: "ALL" }],
          dynamicOptions: { functionName: "loadYears_critics_choice" }
        },
        {
          name: "category",
          title: "单个奖项",
          type: "enumeration",
          enumOptions: [
            { title: "全部奖项", value: "ALL" },
            { title: "最佳影片", value: "best_picture" },
            { title: "最佳导演", value: "director" },
            { title: "最佳原创剧本", value: "original_screenplay" },
            { title: "最佳改编剧本", value: "adapted_screenplay" },
            { title: "最佳外语片", value: "foreign" },
            { title: "最佳动画片", value: "animated" },
            { title: "最佳剪辑", value: "editing" },
            { title: "最佳配乐", value: "score" },
            { title: "最佳剧情剧集", value: "tv_drama" },
            { title: "最佳喜剧剧集", value: "tv_comedy" },
            { title: "最佳限定剧/电视电影", value: "tv_limited" }
          ]
        },
        { name: "page", title: "页码", type: "page" }
      ]
    },
    {
      id: "sag",
      title: "演员工会奖",
      subtitle: "1994–2025 · 电影与剧集群像奖",
      functionName: "loadEntry_sag",
      type: "person",
      cacheDuration: 3600,
      params: [
        {
          name: "year",
          title: "年份",
          type: "enumeration",
          enumOptions: [{ title: "全部年份（16:9 横卡）", value: "ALL" }],
          dynamicOptions: { functionName: "loadYears_sag" }
        },
        {
          name: "category",
          title: "单个奖项",
          type: "enumeration",
          enumOptions: [
            { title: "全部奖项", value: "ALL" },
            { title: "电影最佳群像", value: "cast_film" },
            { title: "剧情剧最佳群像", value: "cast_drama" },
            { title: "喜剧剧最佳群像", value: "cast_comedy" }
          ]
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
var COVER_VERSION = "20261227a3";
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

// Embedded historical [year, prizeCount] index for 0ms instant Level 2 year cards & dynamic year pickers
var AWARD_YEAR_COUNTS = {
  oscars: [[2026,15],[2025,16],[2024,18],[2023,15],[2022,16],[2021,16],[2020,16],[2019,15],[2018,15],[2017,15],[2016,15],[2015,15],[2014,16],[2013,16],[2012,15],[2011,15],[2010,15],[2009,16],[2008,15],[2007,15],[2006,15],[2005,15],[2004,15],[2003,15],[2002,16],[2001,14],[2000,14],[1999,13],[1998,13],[1997,13],[1996,13],[1995,14],[1994,14],[1993,14],[1992,14],[1991,13],[1990,14],[1989,14],[1988,14],[1987,15],[1986,14],[1985,14],[1984,12],[1983,16],[1982,16],[1981,12],[1980,13],[1979,12],[1978,13],[1977,11],[1976,12],[1975,12],[1974,11],[1973,11],[1972,12],[1971,14],[1970,12],[1969,13],[1968,12],[1967,10],[1966,13],[1965,10],[1964,10],[1963,9],[1962,8],[1961,8],[1960,9],[1959,10],[1958,11],[1957,8],[1956,7],[1955,7],[1954,7],[1953,7],[1952,8],[1951,8],[1950,7],[1949,6],[1948,9],[1947,6],[1946,8],[1945,7],[1944,7],[1943,10],[1942,6],[1941,7],[1940,7],[1939,8],[1938,7],[1937,7],[1936,7],[1935,7],[1934,6],[1932,5],[1931,5],[1930,9],[1929,7]],
  emmy: [[2026,1],[2025,9],[2024,9],[2023,4],[2021,1],[2020,7],[2019,11],[2018,6],[2017,8],[2016,6],[2015,6],[2014,9],[2013,7],[2012,8],[2011,6],[2010,7],[2009,6],[2008,6],[2007,8],[2006,6],[2005,7],[2004,7],[2003,9],[2002,8],[2001,8],[2000,7],[1999,7],[1998,8],[1997,6],[1996,5],[1995,5],[1994,6],[1993,5],[1992,4],[1991,5],[1990,6],[1989,5],[1988,4],[1987,5],[1986,5],[1985,4],[1984,6],[1983,5],[1982,5],[1981,6],[1980,4],[1979,5],[1978,6],[1977,5],[1976,4],[1975,8],[1974,7],[1973,5],[1972,5],[1971,4],[1970,2],[1969,3],[1968,3],[1967,4],[1966,3],[1965,2],[1964,3],[1963,3],[1962,3],[1961,4],[1960,3],[1959,3],[1958,2],[1957,3],[1956,2],[1955,1]],
  bafta: [[2026,4],[2025,5],[2024,7],[2023,6],[2022,5],[2021,6],[2020,9],[2019,7],[2018,6],[2017,3],[2016,6],[2015,4],[2014,7],[2013,7],[2012,8],[2011,4],[2010,6],[2009,7],[2008,4],[2007,10],[2006,7],[2005,6],[2004,6],[2003,5],[2002,6],[2001,7],[2000,7],[1999,6],[1998,4],[1997,10],[1996,6],[1995,6],[1994,7],[1993,9],[1992,6],[1991,7],[1990,9],[1989,4],[1988,9],[1987,10],[1986,9],[1985,7],[1984,6],[1983,8],[1982,4],[1981,3],[1980,6],[1979,5],[1978,5],[1977,4],[1976,4],[1975,5],[1974,4],[1973,6],[1972,4],[1971,3],[1970,3],[1969,5],[1968,2],[1967,3],[1966,2],[1965,4],[1964,2],[1963,1],[1962,5],[1961,3],[1960,1],[1959,3],[1958,2],[1957,1],[1956,1],[1955,3],[1954,1],[1953,1],[1952,1],[1951,1],[1950,3],[1949,3],[1948,1]],
  golden_globe: [[2026,5],[2025,7],[2024,3],[2023,16],[2022,3],[2021,8],[2020,9],[2019,2],[2018,3],[2017,5],[2016,7],[2015,2],[2014,6],[2013,6],[2012,4],[2011,2],[2010,5],[2009,3],[2008,3],[2007,3],[2006,4],[2005,5],[2004,2],[2003,4],[2002,5],[2001,3],[2000,3],[1999,6],[1998,7],[1997,7],[1996,6],[1995,5],[1994,6],[1993,2],[1992,4],[1991,3],[1990,4],[1989,1],[1988,2],[1987,5],[1986,4],[1985,5],[1984,2],[1983,4],[1982,1],[1981,2],[1979,1],[1978,3],[1977,6],[1976,1],[1975,3],[1974,4],[1973,4],[1972,5],[1971,3],[1970,6],[1969,1],[1968,3],[1967,2],[1966,2],[1965,5],[1964,2],[1963,1],[1962,2],[1961,2],[1960,4],[1959,3],[1958,5],[1957,1],[1956,2],[1955,2],[1954,3],[1951,1],[1950,1],[1949,2],[1948,1],[1946,1],[1944,1]],
  cannes: [[2027,1],[2026,7],[2025,5],[2024,6],[2023,7],[2022,8],[2021,4],[2019,4],[2018,4],[2017,4],[2016,10],[2015,5],[2014,6],[2013,6],[2012,6],[2011,6],[2010,3],[2009,6],[2008,6],[2007,3],[2006,5],[2005,4],[2004,8],[2003,5],[2002,3],[2001,4],[2000,4],[1999,4],[1998,5],[1997,5],[1996,6],[1995,3],[1994,6],[1993,4],[1992,4],[1991,4],[1990,6],[1989,4],[1988,3],[1987,5],[1986,6],[1985,4],[1984,5],[1983,4],[1982,3],[1981,4],[1980,6],[1979,4],[1978,5],[1977,1],[1976,4],[1975,6],[1974,5],[1973,5],[1972,4],[1971,5],[1970,4],[1969,5],[1967,6],[1966,2],[1965,4],[1964,2],[1963,4],[1962,3],[1961,3],[1960,3],[1959,3],[1958,5],[1957,4],[1956,4],[1955,3],[1953,1],[1952,3],[1951,3],[1949,2],[1946,4]],
  venice: [[2026,2],[2025,5],[2024,2],[2023,3],[2022,2],[2021,2],[2020,1],[2019,2],[2018,4],[2017,2],[2016,2],[2015,4],[2014,2],[2013,3],[2012,2],[2011,2],[2010,4],[2009,3],[2008,3],[2007,3],[2006,2],[2005,3],[2004,3],[2003,3],[2002,2],[2001,2],[2000,3],[1999,2],[1998,2],[1997,2],[1996,3],[1995,4],[1994,5],[1993,4],[1992,3],[1991,3],[1990,3],[1989,3],[1988,2],[1987,2],[1986,3],[1985,2],[1984,2],[1983,4],[1982,2],[1981,3],[1980,3],[1970,1],[1968,2],[1967,3],[1966,2],[1965,5],[1964,3],[1963,3],[1962,4],[1961,2],[1960,2],[1959,3],[1958,3],[1957,1],[1955,1],[1954,6],[1953,3],[1952,3],[1951,2],[1950,1],[1949,1],[1937,1]],
  berlin: [[2026,1],[2025,3],[2024,3],[2023,7],[2022,6],[2021,4],[2020,1],[2019,4],[2018,2],[2017,3],[2016,4],[2015,4],[2014,3],[2013,3],[2012,3],[2011,4],[2010,4],[2009,4],[2008,4],[2007,2],[2006,3],[2005,3],[2004,2],[2003,2],[2002,3],[2001,3],[2000,2],[1999,1],[1998,2],[1997,2],[1996,2],[1995,3],[1994,2],[1993,3],[1992,5],[1991,3],[1990,5],[1989,2],[1988,3],[1987,2],[1986,3],[1985,4],[1984,3],[1983,4],[1982,4],[1981,2],[1980,4],[1979,2],[1978,4],[1977,3],[1976,3],[1975,3],[1974,2],[1973,2],[1972,2],[1971,2],[1970,1],[1969,1],[1968,5],[1967,3],[1966,4],[1965,4],[1964,2],[1963,3],[1962,2],[1961,3],[1960,1],[1959,3],[1958,1],[1957,2],[1956,2],[1955,2],[1954,2],[1953,2],[1952,2],[1951,5]],
  golden_horse: [[2025,2],[2023,2],[2022,1],[2018,1],[2017,1],[2016,2],[2015,2],[2014,2],[2013,3],[2012,2],[2011,3],[2010,2],[2009,3],[2008,2],[2007,2],[2006,4],[2005,3],[2004,2],[2003,3],[2002,2],[2001,2],[2000,2],[1999,2],[1998,2],[1997,3],[1996,2],[1995,2],[1994,2],[1993,2],[1992,2],[1991,2],[1990,2],[1989,2],[1988,2],[1987,2],[1986,2],[1985,3],[1984,2],[1983,2],[1982,2],[1981,2],[1980,2],[1979,3],[1978,2],[1977,2],[1976,2],[1975,2],[1973,2],[1972,2],[1971,2],[1970,2],[1969,2],[1968,2],[1967,2],[1966,2],[1965,2],[1963,2],[1962,2]],
  hkfa: [[2023,3],[2022,1],[2021,1],[2018,1],[2017,2],[2016,3],[2014,1],[2013,1],[2012,3],[2011,5],[2010,3],[2009,5],[2008,6],[2007,5],[2006,4],[2005,4],[2004,3],[2003,3],[2002,3],[2001,2],[2000,1],[1999,3],[1998,3],[1997,4],[1996,3],[1995,3],[1994,4],[1993,1],[1992,6],[1991,1],[1990,1],[1989,3],[1988,2],[1987,3],[1986,4],[1985,4],[1984,2],[1983,3],[1982,1],[1981,1]],
  golden_rooster: [[2023,1],[2022,1],[2021,2],[2020,1],[2019,2],[2017,1],[2016,3],[2015,2],[2013,1],[2011,1],[2009,2],[2008,2],[2007,1],[2006,3],[2005,2],[2004,2],[2003,4],[2002,2],[2001,1],[2000,4],[1999,6],[1998,1],[1997,3],[1996,2],[1995,1],[1994,3],[1993,2],[1992,3],[1991,5],[1990,5],[1989,3],[1988,4],[1987,3],[1986,6],[1985,3],[1984,1],[1983,1],[1982,2],[1981,2],[1980,2]],
  critics_choice: [[2026,4],[2025,1],[2024,2],[2023,1],[2022,1],[2021,1],[2020,4],[2019,1],[2018,2],[2016,1],[2015,1],[2014,4],[2013,5],[2012,2],[2011,1],[2010,1],[2009,1],[2008,2],[2007,2],[2006,2],[2005,2],[2004,1],[2003,1],[2002,3],[2001,2],[2000,4],[1999,1],[1998,1],[1997,1],[1996,1]],
  sag: [[2025,1],[2024,2],[2022,2],[2021,2],[2020,1],[2019,2],[2018,2],[2017,3],[2016,2],[2014,4],[2013,3],[2012,3],[2011,2],[2010,4],[2009,3],[2008,3],[2007,3],[2006,4],[2005,3],[2004,5],[2003,5],[2002,5],[2001,4],[2000,4],[1999,2],[1998,2],[1997,3],[1996,4],[1995,2],[1994,1]]
};

var PAGE_SIZE = 24;
var CACHE_TTL_MS = 6 * 3600 * 1000;
var TMDB_BATCH_SIZE = 8;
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

function getAssetBase(dataMirror) {
  if (dataMirror === "fastly") return MIRROR_BASES.fastly;
  if (dataMirror === "cdn") return MIRROR_BASES.cdn;
  return MIRROR_BASES.pages;
}

function getAwardCovers(aid, dataMirror) {
  var base = getAssetBase(dataMirror) + "/covers";
  var v = "?v=" + COVER_VERSION;
  return {
    portrait: base + "/p_" + aid + ".jpg" + v,
    landscape: base + "/c_" + aid + ".jpg" + v
  };
}

function getYearCover(year, dataMirror) {
  return getAssetBase(dataMirror) + "/years/y_" + year + ".jpg?v=" + COVER_VERSION;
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
  var lastFast = readJsonStorage("rex_awards_fast_mirror_v1", "");
  var defaults = [MIRROR_BASES.pages, MIRROR_BASES.fastly, MIRROR_BASES.cdn, MIRROR_BASES.raw];
  if (lastFast && defaults.indexOf(lastFast) > 0) {
    return [lastFast].concat(defaults.filter(function (b) { return b !== lastFast; }));
  }
  return defaults;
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
        timeout: 4,
        headers: { "User-Agent": FETCH_UA, "Accept": "application/json" }
      });
      var data = resp.data;
      if (typeof data === "string") data = JSON.parse(data);
      if (Array.isArray(data)) {
        writeJsonStorage(cacheKey, { ts: Date.now(), data: data });
        if (dataMirror === "auto" || !dataMirror) {
          writeJsonStorage("rex_awards_fast_mirror_v1", bases[i]);
        }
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
  if (!s || s === "ALL") return 0;
  var m = /(\d{4})/.exec(s);
  if (m) return Number(m[1]) || 0;
  var m2 = /^(\d{2})$/.exec(s);
  if (m2) {
    var yy = Number(m2[1]);
    return yy <= 30 ? (2000 + yy) : (1900 + yy);
  }
  return 0;
}

// Level 1 helper: 12 Award Person/Group Cards (tapping routes to peopleId -> Level 2 without playback page!)
function buildSingleAwardCard(aid, dataMirror) {
  var meta = AWARD_META[aid];
  var covers = getAwardCovers(aid, dataMirror);
  return {
    id: "years:" + aid,
    type: "person",
    mediaType: "person",
    title: meta.name,
    name: meta.name,
    subtitle: meta.desc,
    role: meta.short,
    description: meta.name + "（" + meta.en + "）\n" + meta.desc + "\n点击进入查看全部历史年份。",
    avatar: covers.portrait,
    avatarUrl: covers.portrait,
    profilePath: covers.portrait,
    coverUrl: covers.portrait,
    posterPath: covers.portrait,
    backdropPath: covers.landscape
  };
}

function buildAwardCards(dataMirror) {
  return ALL_AWARD_IDS.map(function (aid) {
    return buildSingleAwardCard(aid, dataMirror);
  });
}

// Level 2 helper: ALL historical years as Person/Group Cards (tapping routes to peopleId -> Level 3 TMDB poster wall without playback page!)
function buildSingleYearCard(aid, y, count, dataMirror) {
  var meta = AWARD_META[aid];
  var yCover = getYearCover(y, dataMirror);
  return {
    id: "year:" + aid + ":" + y,
    type: "person",
    mediaType: "person",
    title: String(y),
    name: String(y),
    subtitle: meta.short + " · " + count + " 项",
    role: meta.short,
    description: y + "年 " + meta.name + "（共收录 " + count + " 项非演员获奖作品），点击直达当年获奖影视海报墙。",
    avatar: yCover,
    avatarUrl: yCover,
    profilePath: yCover,
    coverUrl: yCover,
    posterPath: yCover,
    backdropPath: yCover
  };
}

function buildYearCards(aid, dataMirror) {
  var meta = AWARD_META[aid];
  var pairs = AWARD_YEAR_COUNTS[aid] || [];
  if (!meta || pairs.length === 0) return [];
  return pairs.map(function (pair) {
    return buildSingleYearCard(aid, pair[0], pair[1], dataMirror);
  });
}

function resolveProfileByTargetId(targetId, dataMirror) {
  var mYears = /^years:([a-z_]+)$/.exec(targetId);
  if (mYears && AWARD_META[mYears[1]]) {
    return [buildSingleAwardCard(mYears[1], dataMirror)];
  }
  var mYear = /^year:([a-z_]+):(\d{4})$/.exec(targetId);
  if (mYear && AWARD_META[mYear[1]]) {
    var aid = mYear[1];
    var y = Number(mYear[2]);
    var pairs = AWARD_YEAR_COUNTS[aid] || [];
    var cnt = 0;
    for (var i = 0; i < pairs.length; i++) {
      if (pairs[i][0] === y) { cnt = pairs[i][1]; break; }
    }
    return [buildSingleYearCard(aid, y, cnt, dataMirror)];
  }
  return [];
}

// Level 3 helper: TMDB Movie/TV Posters for a specific award + year, subtitle = single prize name ONLY
async function buildYearPrizeItems(aid, targetYear, settings, categoryExact) {
  var meta = AWARD_META[aid];
  if (!meta) throw new Error("未知奖项：" + aid);
  var rows = await fetchAwardsList([aid], settings.dataMirror);
  var cat = categoryExact && categoryExact !== "ALL" ? String(categoryExact) : "";
  var yearRows = rows.filter(function (r) {
    if (!r.id || !r.t || r.y !== targetYear) return false;
    if (cat && r.c !== cat) return false;
    return true;
  });
  if (yearRows.length === 0) {
    throw new Error(targetYear + "年 " + meta.name + " 暂无收录记录");
  }
  var prizeItems = yearRows.map(function (row) {
    return {
      id: row.id,
      type: "tmdb",
      mediaType: row.m,
      title: row.t,
      subtitle: row.cn,
      genreTitle: row.cn,
      releaseDate: targetYear + "-01-01",
      description: targetYear + "年 " + meta.name + "「" + row.cn + "」获奖作品"
    };
  });
  return hydrateTmdbItems(prizeItems, settings.tmdbCover !== "off");
}

async function queryAndFormat(records, opts) {
  var targetYear = normalizeYearFilter(opts.year);
  var catExact = opts.categoryExact && opts.categoryExact !== "ALL" ? String(opts.categoryExact) : "";
  var textKw = String(opts.textKeyword || "").trim().toLowerCase();
  var singleAward = Boolean(opts.singleAward);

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
    var sub = targetYear
      ? (singleAward ? row.cn : (row.awardShort + " · " + row.cn))
      : (singleAward ? (row.y + " · " + row.cn) : (row.y + " · " + row.awardShort + " · " + row.cn));
    return {
      id: row.id,
      type: "tmdb",
      mediaType: row.m,
      title: row.t,
      subtitle: sub,
      genreTitle: row.cn,
      releaseDate: row.y + "-01-01",
      description: row.y + "年 " + row.awardName + "「" + row.cn + "」获奖作品"
    };
  });

  var page = Number(opts.page) || 1;
  if (page < 1) page = 1;
  var start = (page - 1) * PAGE_SIZE;
  if (start >= items.length) return [];
  var paged = items.slice(start, start + PAGE_SIZE);
  return hydrateTmdbItems(paged, opts.tmdbCover !== "off");
}

// Dynamic Year Options (0ms from embedded AWARD_YEAR_COUNTS)
function yearOptionsFor(aid) {
  var opts = [{ title: "全部年份（16:9 横卡）", value: "ALL" }];
  var pairs = AWARD_YEAR_COUNTS[aid] || [];
  for (var i = 0; i < pairs.length; i++) {
    var y = String(pairs[i][0]);
    opts.push({ title: y, value: y });
  }
  return opts;
}

async function loadHomeYearOptions(params) {
  var p = params || {};
  var aid = String(p.award || "ALL");
  if (!aid || aid === "ALL" || !AWARD_YEAR_COUNTS[aid]) {
    return [{ title: "全部年份（16:9 横卡）", value: "ALL" }];
  }
  return yearOptionsFor(aid);
}

async function loadYears_oscars() { return yearOptionsFor("oscars"); }
async function loadYears_emmy() { return yearOptionsFor("emmy"); }
async function loadYears_bafta() { return yearOptionsFor("bafta"); }
async function loadYears_golden_globe() { return yearOptionsFor("golden_globe"); }
async function loadYears_cannes() { return yearOptionsFor("cannes"); }
async function loadYears_venice() { return yearOptionsFor("venice"); }
async function loadYears_berlin() { return yearOptionsFor("berlin"); }
async function loadYears_golden_horse() { return yearOptionsFor("golden_horse"); }
async function loadYears_hkfa() { return yearOptionsFor("hkfa"); }
async function loadYears_golden_rooster() { return yearOptionsFor("golden_rooster"); }
async function loadYears_critics_choice() { return yearOptionsFor("critics_choice"); }
async function loadYears_sag() { return yearOptionsFor("sag"); }

// Entry 1: Unified 3-Level Home (routes via peopleId / genreId so tapping Award or Year NEVER opens a playback page!)
async function loadAwardsHome(params) {
  var p = params || {};
  var s = readSettings(p);
  var page = Number(p.page) || 1;

  // 1) Native works/directory page triggered by tapping a person card (peopleId) or genre chip (genreId)
  var targetId = String(p.peopleId || p.genreId || "").trim();
  if (targetId) {
    if (String(p.section || "") === "profile") {
      return resolveProfileByTargetId(targetId, s.dataMirror);
    }
    if (page > 1) return [];
    var mYears = /^years:([a-z_]+)$/.exec(targetId);
    if (mYears && AWARD_META[mYears[1]]) {
      return buildYearCards(mYears[1], s.dataMirror);
    }
    var mYear = /^year:([a-z_]+):(\d{4})$/.exec(targetId);
    if (mYear && AWARD_META[mYear[1]]) {
      return buildYearPrizeItems(mYear[1], Number(mYear[2]), s, "");
    }
  }

  // 2) Dropdown filter mode: award -> year
  var aid = String(p.award || "ALL");
  if (!aid || aid === "ALL" || !AWARD_META[aid]) {
    if (page > 1) return [];
    return buildAwardCards(s.dataMirror);
  }

  var targetYear = normalizeYearFilter(p.year);
  if (!targetYear) {
    if (page > 1) return [];
    return buildYearCards(aid, s.dataMirror);
  }

  if (page > 1) return [];
  return buildYearPrizeItems(aid, targetYear, s, "");
}

// Per-award entry helper: default shows Level 2 (all historical years as person cards -> tapping goes straight to TMDB poster wall!)
async function loadSingleAwardEntry(aid, params) {
  var p = params || {};
  var s = readSettings(p);
  var page = Number(p.page) || 1;

  var targetId = String(p.peopleId || p.genreId || "").trim();
  if (targetId) {
    if (String(p.section || "") === "profile") {
      return resolveProfileByTargetId(targetId, s.dataMirror);
    }
    if (page > 1) return [];
    var mYears = /^years:([a-z_]+)$/.exec(targetId);
    if (mYears && AWARD_META[mYears[1]]) {
      return buildYearCards(mYears[1], s.dataMirror);
    }
    var mYear = /^year:([a-z_]+):(\d{4})$/.exec(targetId);
    if (mYear && AWARD_META[mYear[1]]) {
      return buildYearPrizeItems(mYear[1], Number(mYear[2]), s, "");
    }
  }

  var targetYear = normalizeYearFilter(p.year);
  var cat = String(p.category || "ALL");

  // Default (ALL years + ALL categories) -> Level 2: ALL historical years as 16:9 horizontal cards
  if (!targetYear && cat === "ALL") {
    if (page > 1) return [];
    return buildYearCards(aid, s.dataMirror);
  }

  // Specific year -> Level 3: TMDB posters with ONLY single prize name in subtitle
  if (targetYear) {
    if (page > 1) return [];
    return buildYearPrizeItems(aid, targetYear, s, cat);
  }

  // Specific category across all years -> paginated TMDB posters
  var rows = await fetchAwardsList([aid], s.dataMirror);
  return queryAndFormat(rows, {
    year: "",
    categoryExact: cat,
    page: page,
    tmdbCover: s.tmdbCover,
    singleAward: true
  });
}

async function loadEntry_oscars(p) { return loadSingleAwardEntry("oscars", p); }
async function loadEntry_emmy(p) { return loadSingleAwardEntry("emmy", p); }
async function loadEntry_bafta(p) { return loadSingleAwardEntry("bafta", p); }
async function loadEntry_golden_globe(p) { return loadSingleAwardEntry("golden_globe", p); }
async function loadEntry_cannes(p) { return loadSingleAwardEntry("cannes", p); }
async function loadEntry_venice(p) { return loadSingleAwardEntry("venice", p); }
async function loadEntry_berlin(p) { return loadSingleAwardEntry("berlin", p); }
async function loadEntry_golden_horse(p) { return loadSingleAwardEntry("golden_horse", p); }
async function loadEntry_hkfa(p) { return loadSingleAwardEntry("hkfa", p); }
async function loadEntry_golden_rooster(p) { return loadSingleAwardEntry("golden_rooster", p); }
async function loadEntry_critics_choice(p) { return loadSingleAwardEntry("critics_choice", p); }
async function loadEntry_sag(p) { return loadSingleAwardEntry("sag", p); }

// Level 2 & Level 3 drill-down via loadDetail(link)
// Uses BOTH relatedItems (rendered directly in Rex Video Detail) AND genreItems (opens native full-screen list grid!)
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
  var awardCovers = getAwardCovers(aid, settings.dataMirror);

  // Level 2: award:<id> -> ALL historical years (0ms instant!)
  if (!yearStr) {
    var yearItems = buildYearCards(aid, settings.dataMirror);
    if (yearItems.length === 0) {
      throw new Error(meta.name + " 暂无年份记录");
    }
    var maxYear = yearItems[0].title;
    var minYear = yearItems[yearItems.length - 1].title;

    var genreItems = [
      { id: "years:" + aid, title: "全部年份横卡 (" + minYear + "–" + maxYear + ")" }
    ];
    for (var i = 0; i < yearItems.length; i++) {
      genreItems.push({
        id: "year:" + aid + ":" + yearItems[i].title,
        title: yearItems[i].title
      });
    }

    return {
      id: "award:" + aid,
      type: "url",
      link: "award:" + aid,
      title: meta.name,
      subtitle: yearItems.length + " 个年份（" + minYear + "–" + maxYear + "）",
      description: meta.name + "（" + meta.en + "）共收录 " + yearItems.length + " 个年份（" + minYear + "–" + maxYear + "）。\n• 点击下方「全部年份横卡」标签可全屏浏览 16:9 年份横卡\n• 或直接点击年份标签 / 下方相关年份卡片进入当年获奖海报。",
      genreTitle: meta.short,
      genreItems: genreItems,
      coverRatio: 1.77,
      coverUrl: awardCovers.landscape,
      posterPath: awardCovers.portrait,
      detailPoster: awardCovers.portrait,
      backdropPath: awardCovers.landscape,
      peoples: yearItems.map(function (y) {
        return { id: y.id, title: y.title, avatar: y.avatar, role: meta.short };
      }),
      relatedItems: yearItems,
      childItems: yearItems
    };
  }

  // Level 3: award:<id>:<year> -> TMDB movie/TV posters, title = work name, subtitle = single prize name ONLY
  var targetYear = Number(yearStr);
  var prizeItems = await buildYearPrizeItems(aid, targetYear, settings, "");
  var yCover = getYearCover(targetYear, settings.dataMirror);
  var firstPoster = yCover;
  var firstBackdrop = yCover;
  for (var p = 0; p < prizeItems.length; p++) {
    if (prizeItems[p].posterPath && firstPoster === yCover) {
      firstPoster = TMDB_IMG_POSTER + prizeItems[p].posterPath;
    }
    if (prizeItems[p].backdropPath && firstBackdrop === yCover) {
      firstBackdrop = TMDB_IMG_BACKDROP + prizeItems[p].backdropPath;
    }
  }

  return {
    id: "award:" + aid + ":" + targetYear,
    type: "url",
    link: "award:" + aid + ":" + targetYear,
    title: targetYear + "年 " + meta.name,
    subtitle: "共 " + prizeItems.length + " 个单项奖",
    description: targetYear + "年 " + meta.name + " 全部非演员获奖作品（点击下方任意作品直达 TMDB 详情页）。",
    genreTitle: meta.short,
    genreItems: [
      { id: "year:" + aid + ":" + targetYear, title: "全屏海报墙 (" + prizeItems.length + "项获奖作品)" },
      { id: "years:" + aid, title: "返回" + meta.short + "全部年份横卡" }
    ],
    coverUrl: firstPoster,
    posterPath: firstPoster,
    detailPoster: firstPoster,
    backdropPath: firstBackdrop,
    relatedItems: prizeItems,
    childItems: prizeItems
  };
}

async function search(params) {
  var p = params || {};
  var kw = String(p.keyword || "").trim();
  if (!kw) return [];
  var s = readSettings(p);
  var rows = await fetchAwardsList(ALL_AWARD_IDS, s.dataMirror);
  return queryAndFormat(rows, { textKeyword: kw, page: p.page, tmdbCover: s.tmdbCover, singleAward: false });
}
