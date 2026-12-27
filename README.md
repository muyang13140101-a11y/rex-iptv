# Rex 同步卫视 · 央视 IPTV & 主流影视奖项模块

专为 **Rex**（iOS / iPadOS / macOS / tvOS）打造的两大实用模块集合：

1. **同步卫视 · 央视 IPTV**（`rex-iptv-weishi.js`）：中国大陆同步卫视与央视多源自动聚合直播 + 极简无框双比例封面 + 实时 EPG 节目单。
2. **主流影视奖项**（`rex-awards.js`）：收录 12 大主流影视奖项全部历史年份的**非演员类获奖作品**（影片/剧集/限定剧/导演/编剧/摄影/剪辑/配乐/视效/群像等），直连 TMDB 原生详情页。

---

## 一、模块订阅地址（直接复制到 Rex「模块管理 → 从链接导入」）

| 模块 | 首选：GitHub Pages 直连 | 备用：jsDelivr CDN 镜像 |
| --- | --- | --- |
| **同步卫视 · 央视 IPTV** (`v1.6.0`) | `https://muyang13140101-a11y.github.io/rex-iptv/rex-iptv-weishi.js` | `https://cdn.jsdelivr.net/gh/muyang13140101-a11y/rex-iptv@main/rex-iptv-weishi.js` |
| **主流影视奖项** (`v1.5.0`) | `https://muyang13140101-a11y.github.io/rex-iptv/rex-awards.js` | `https://cdn.jsdelivr.net/gh/muyang13140101-a11y/rex-iptv@main/rex-awards.js` |

其他可用数据直链：
- IPTV 精简源（卫视 + 央视）：`https://muyang13140101-a11y.github.io/rex-iptv/dist/weishi-cctv.m3u`
- IPTV 完整源（含港澳台 / 地方台）：`https://muyang13140101-a11y.github.io/rex-iptv/dist/all.m3u`
- 奖项模块 SVG 图标：`https://muyang13140101-a11y.github.io/rex-iptv/dist/awards/icon.svg`
- 奖项数据索引 JSON：`https://muyang13140101-a11y.github.io/rex-iptv/dist/awards/index.json`

---

## 二、模块 1：同步卫视 · 央视 IPTV（`rex-iptv-weishi.js`）

### 功能亮点

- **全套卫视 + 央视**：覆盖 39+ 实测可用卫视频道与 43+ 央视频道，内置 `Guovin`、`vbskycn`、`YanG`、`suxuang`、`iptv-org` 多源自动聚合。
- **每 6 小时自动聚合更新**：GitHub Actions 自动拉取多个活跃公开源，清洗公告/假视频条目、合并同名频道，输出精简 `dist/weishi-cctv.m3u` 和完整 `dist/all.m3u`。
- **中国大陆多镜像防断连**：模块自动按 `GitHub Pages → Fastly jsDelivr → Gcore jsDelivr → jsDelivr → GitHub Raw → 国内直连备用源` 顺序回退。
- **同名频道多直播源切换**：单个频道自动巡检去死链并按清晰度与延迟排序，提供精简命名的 `直播源1` / `直播源2` / `直播源3` 快速切换（兼容 `episodeItems` 与 `loadResource`）。
- **详情页实时 EPG 节目单**：按北京时间（UTC+8）展示「▶ 正在播出」「⏭ 即将播出」及当日节目表（支持自定义 DIYP JSON 接口，也可在全局参数关闭）。
- **Apple 四端专项适配**：
  - **tvOS 免打字**：内置 6 档预设源下拉，遥控器直接选；长按频道即可收藏至「我的收藏」。
  - **智能播放器调度**：默认使用内置播放器（`app`）以获得最佳国内直播流与自定义请求头兼容性，也支持切换智能适配或系统硬解（`system`）。
  - **极简无框双比例台标封面**：竖版 `2:3/9:16`（`p_*.jpg`）与横版 `16:9`（`c_*.jpg`）纯净渐变底 + 高清台标，无多余边框与遮挡。

### 推荐首页分区

- **卫视直播**：各大省级卫视同步直播
- **央视直播**：CCTV / CGTN 全套频道
- **我的收藏**：长按任意频道加入常看列表（tvOS 长按遥控器确认键）
- **全部分组**：按 `卫视频道 / 央视频道 / 港澳台 / 地方频道` 浏览

### 常用全局参数说明

| 参数 | 推荐设置 | 说明 |
| --- | --- | --- |
| **内置直播源** | `自动聚合源 · 卫视+央视（推荐）` | 体积小加载快；想看地方台/港澳台可切换「全部频道」 |
| **自定义订阅链接** | 留空（或填自己的 M3U/TXT 链接） | 支持多条链接（换行或逗号分隔），支持内网 `udpxy` 源 |
| **网络协议策略** | `IPv4 优先`（纯 IPv4 宽带选 `仅保留 IPv4`） | 避免无 IPv6 环境下排到打不开的 IPv6 线路 |
| **播放器内核** | `内置播放器 app（推荐）` | 对国内 HTTP/HLS 直播流和自定义请求头兼容性最好 |
| **详情页 EPG 节目单** | `开启` | 详情页展示正在播出与今日节目表 |

---

## 三、模块 2：主流影视奖项（`rex-awards.js`）

### 收录范围（12 大奖项 · 3,398 条记录）

全部排除个人表演奖项，仅保留与作品本身相关的奖项（影片 / 剧集 / 限定剧 / 导演 / 编剧 / 摄影 / 剪辑 / 配乐 / 艺术指导 / 服装 / 化妆 / 音效 / 视效 / 群像等），并直连 **TMDB 原生详情页**：

- **美国主流**：奥斯卡金像奖（1929–2026）、艾美奖（1955–2026）、金球奖（1944–2026）、评论家选择奖（1996–2026）、演员工会奖（仅群像奖，1994–2025）
- **英国主流**：英国学院奖 BAFTA 电影 & 电视（1948–2026）
- **欧洲三大电影节**：戛纳电影节（1946–2027）、威尼斯电影节（1937–2026）、柏林电影节（1951–2026）
- **华语三大奖**：金马奖（1962–2025）、香港电影金像奖（1981–2023）、中国电影金鸡奖（1980–2023）

### 三级浏览与模块入口

- **全部奖项（三级浏览 · 人物/分组路由）**：
  1. **一级界面（12 大奖项）**：采用 `type: "person"` 人物/分组卡片（绕开视频播放页），展示专属图标与奖项名。
  2. **二级界面（全部历史年份）**：点击任意奖项直接通过 `peopleId` 路由进入全部历史年份（1929–2027）卡片列表，无播放按钮干扰。
  3. **三级界面（获奖作品海报墙）**：点击任意年份直接通过 `peopleId` 进入当年 TMDB 影视作品海报墙，作品标题下方仅显示单个奖项名称（如 `最佳摄影`、`最佳限定剧`、`最佳剧情剧集`），点击作品直达 TMDB 详情页。
- **12 个独立奖项专场入口**：奥斯卡金像奖、艾美奖、英国学院奖、金球奖、戛纳、威尼斯、柏林、金马、香港金像、中国金鸡、评论家选择、演员工会（内置动态历史年份下拉与单项奖筛选）及全局搜索。
- **每周自动同步**：GitHub Actions（`.github/workflows/sync-awards.yml`）每周一北京时间 12:00 自动从 Wikidata 同步更新 `dist/awards/`。

---

## 四、开启 GitHub Pages（Fork 本仓库时）

1. 打开仓库页面 → **Settings** → **Pages**。
2. **Source** 选择 **Deploy from a branch**，分支选 **`main`**、目录选 **`/ (root)`**，点击 **Save**。
3. 等待 1–2 分钟部署完成后，即可通过 `https://<用户名>.github.io/<仓库名>/rex-iptv-weishi.js` 和 `rex-awards.js` 访问。

---

## 五、进阶：本地真实网络测活（IPTV）

GitHub Actions 位于海外机房，为避免误杀仅限中国大陆可播的优质源，云端定时任务只做清洗与去重不做强制测活。

如果你想基于自己家的真实宽带测速排序并剔除死链，在终端执行：

```bash
git clone https://github.com/muyang13140101-a11y/rex-iptv.git
cd rex-iptv
python3 scripts/sync_iptv.py --probe --ipv4-only
git add dist/ && git commit -m "chore: update locally probed playlists" && git push
```

---

## 免责声明

本仓库仅提供开源 IPTV 播放列表聚合脚本、公开影视奖项数据整理与 Rex 模块代码，不托管、不存储、不转播任何音视频流内容；所有公开流链接、EPG 与奖项数据均来自第三方公开项目。
