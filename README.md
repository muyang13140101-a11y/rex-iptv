# Rex 同步卫视 · 央视 IPTV

专为 **Rex**（iOS / iPadOS / macOS / tvOS）打造的中国大陆同步卫视与央视 IPTV 方案，将 **多源自动聚合（GitHub Actions）+ 开源公开双栈源 + 单文件容错 Rex 模块 + 详情页实时 EPG 节目单** 三合一结合。

## 功能亮点

- **全套卫视 + 央视**：覆盖 50+ 卫视频道（湖南、浙江、江苏、东方、北京、深圳、广东等主流卫视置顶）与 45+ 央视频道（CCTV1–CCTV17、CCTV5+、CCTV4K/8K、CGTN 等）。
- **每 6 小时自动聚合更新**：GitHub Actions 自动拉取多个活跃公开源，清洗公告/广告假条目、合并同名频道、补全国内直连台标（`fanmingming/live`），输出精简 `dist/weishi-cctv.m3u` 和完整 `dist/all.m3u`。
- **中国大陆多镜像防断连**：模块自动按 `GitHub Pages → jsDelivr CDN → Fastly jsDelivr → GitHub Raw → 国内直连备用源` 顺序回退，无需手动折腾代理。
- **同名频道多线路切换**：单个频道自动聚合多条 IPv4/IPv6 线路，同时通过 `episodeItems`（每条线路独立详情链接）与 `loadResource`（`type: "stream"`）提供多线路播放地址，符合 Rex 官方模块规范（0 报错 0 警告）。
- **详情页实时 EPG 节目单**：按北京时间（UTC+8）展示「▶ 正在播出」「⏭ 即将播出」及当日节目表（支持自定义 DIYP JSON 接口，也可在全局参数关闭）。
- **Apple 四端专项适配**：
  - **tvOS 免打字**：内置 6 档预设源下拉，遥控器直接选；长按频道即可收藏至「我的收藏」。
  - **智能播放器调度**：默认使用内置播放器（`app`）以获得最佳国内直播流与自定义请求头兼容性，也支持切换智能适配或系统硬解（`system`）。
  - **极简无框双比例台标封面**：竖版 `2:3/9:16`（`p_*.jpg`）与横版 `16:9`（`c_*.jpg`）纯净渐变底 + 高清台标，无多余边框与遮挡。

---

## 一、开启 GitHub Pages（推荐，国内访问更稳）

1. 打开本仓库页面 → **Settings** → **Pages**。
2. **Source** 选择 **Deploy from a branch**，分支选 **`main`**、目录选 **`/ (root)`**，点击 **Save**。
3. 等待 1–2 分钟部署完成后，即可获得直连地址：
   - 模块地址：`https://muyang13140101-a11y.github.io/rex-iptv/rex-iptv-weishi.js`
   - 精简源地址：`https://muyang13140101-a11y.github.io/rex-iptv/dist/weishi-cctv.m3u`

---

## 二、在 iPhone / iPad / Mac / Apple TV 导入 Rex 模块

在 Rex 的「模块管理 → 从链接导入」中粘贴以下任一地址即可：

- **首选（开启 GitHub Pages 后）**：
  ```text
  https://muyang13140101-a11y.github.io/rex-iptv/rex-iptv-weishi.js
  ```
- **CDN 镜像（无需等待 Pages，即刻可用）**：
  ```text
  https://cdn.jsdelivr.net/gh/muyang13140101-a11y/rex-iptv@main/rex-iptv-weishi.js
  ```

导入后推荐在四端首页添加以下分区：
- **卫视直播**：各大省级卫视同步直播
- **央视直播**：CCTV / CGTN 全套频道
- **我的收藏**：长按任意频道加入常看列表（tvOS 长按遥控器确认键）
- **全部分组**：按 `卫视频道 / 央视频道 / 港澳台 / 地方频道` 浏览

---

## 三、常用全局参数说明

| 参数 | 推荐设置 | 说明 |
| --- | --- | --- |
| **内置直播源** | `自动聚合源 · 卫视+央视（推荐）` | 体积小加载快；想看地方台/港澳台可切换「全部频道」 |
| **自定义订阅链接** | 留空（或填自己的 M3U/TXT 链接） | 支持多条链接（换行或逗号分隔），支持内网 `udpxy` 源 |
| **网络协议策略** | `IPv4 优先`（纯 IPv4 宽带选 `仅保留 IPv4`） | 避免无 IPv6 环境下排到打不开的 IPv6 线路 |
| **播放器内核** | `智能适配` | `.m3u8` 优先原生硬解，非标准流切换软解 |
| **详情页 EPG 节目单** | `开启` | 详情页展示正在播出与今日节目表 |

---

## 四、进阶：在 Mac 本机用中国大陆真实网络测活

GitHub Actions 位于海外机房，为避免误杀仅限中国大陆可播的优质源，云端定时任务只做清洗与去重不做强制测活。

如果你想基于自己家的真实宽带测速排序并剔除死链，在 Mac 终端执行：

```bash
git clone https://github.com/muyang13140101-a11y/rex-iptv.git
cd rex-iptv
python3 scripts/sync_iptv.py --probe
# 可选：若家里宽带不支持 IPv6，加上 --ipv4-only
# python3 scripts/sync_iptv.py --probe --ipv4-only
git add dist/ && git commit -m "chore: update locally probed playlists" && git push
```

---

## 免责声明

本仓库仅提供开源 IPTV 播放列表聚合脚本与 Rex 模块代码，不托管、不存储、不转播任何音视频流内容；所有公开流链接与 EPG 数据均来自第三方公开项目。
