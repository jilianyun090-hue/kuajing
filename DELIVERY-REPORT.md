# GlobalOps V2.0 出海技术志 — 交付与验收报告

- **项目目录**: `/Users/macbook/Desktop/跨境电商博客2`
- **交付日期**: 2026-12-12
- **技术栈**: Next.js 15 (App Router, `output: 'export'`) + TypeScript + MDX (`next-mdx-remote/rsc` + `remark-gfm`) + Tailwind CSS v4 + Motion + Pagefind + Playwright

---

## 一、已完成的核心系统与架构

### 1. 网站信息架构与路由
- **六大主导航栏目**：
  - 跨境电商 (`/ecommerce/`)
  - 出海网络 (`/network/`)
  - 海外社媒 (`/social/`)
  - AI生产力 (`/ai/`)
  - 全球工具 (`/resources/`) —— 下设 **账号帮助中心** (`/accounts/`)
  - 开发者 (`/developer/`)
- **九大核心技术专题** (`/topics/` & `/topics/[slug]/`)：
  - `ecommerce-acceleration`（跨境电商网络加速）
  - `independent-site-optimization`（独立站优化）
  - `tiktok-live-setup`（TikTok 直播配置）
  - `social-media-network`（海外社媒网络）
  - `international-leased-lines`（国际专线）
  - `sd-wan-architecture`（SD-WAN）
  - `ai-productivity-tools`（AI 工具）
  - `github-acceleration`（GitHub 访问加速）
  - `google-account-verification`（Google 账号注册及验证码）
- **首页 13 段布局** (`app/page.tsx` + `app/layout.tsx`)：
  1. 首屏 Hero（定位、核心专题入口与原创瑞士网格矢量网络拓扑图）
  2. 全局搜索入口（快捷意图标签 + 触发检索模态框）
  3. 栏目矩阵（6 大主导航 + `/accounts/`）
  4. 编辑精选文章
  5. 网络专题（国际专线与 SD-WAN + 延迟抖动分解图）
  6. 社媒与 TikTok 直播
  7. AI 生产力目录
  8. 账号帮助中心 (`/accounts/`)
  9. 全球实用资源 (`/resources/`)
  10. 开发者基建 (`/developer/`)
  11. 6 大工程计算工具入口
  12. 最近核验与内容修订台账
  13. 页脚 (`SiteFooter`)
- **技术 SEO 与 GEO**：
  - 独立 TDK、唯一 `<h1>`、`canonical`、静态生成 `/sitemap.xml`、`/robots.txt`、自定义 `/404.html`、面包屑导航。
  - JSON-LD：`Organization`、`BreadcrumbList`、`Article`、`FAQPage`。
  - GEO 优化结构：每篇文章强制包含 `DirectAnswer`、`Prerequisites`、`ParameterTable`（含准确单位）、`FaqBlock`、`SourceList`（真实官方 URL + `verifiedAt`）及 `TechDiagram` 原创 SVG 图。

### 2. UI 视觉系统与交互动效
- **Swiss Grid 瑞士网格色板**：商务蓝 `#163BCE`、云端白 `#F9FAFC`、墨黑 `#151C2C`、雾蓝 `#EDF1F8`、香槟金 `#C49B57`、石板灰 `#64748B`。
- **交互与无障碍**：
  - 滚动收缩吸顶顶栏、全宽 Mega Menu、Motion 滑动指示器（严格响应 `prefers-reduced-motion`）。
  - 全局原生 `<dialog>` 搜索框（`Cmd/Ctrl + K` 打开、`Esc` 直接关闭、`overscroll-behavior: contain`），优先调用静态 `Pagefind` 全文索引并兼容 `/search-index.json` 本地索引降级。
  - 文章页顶部阅读进度条（原生 `animation-timeline: scroll()` + JS 降级）与粘性 Scrollspy 目录（`scroll-target-group: auto` + `IntersectionObserver` 降级）。
  - 仅在直接涉及跨境网络连接的文章文末嵌入纯文本商业关系披露（无任何超链接或自动跳转）；全站严禁展示机场排行、套餐价格或强制弹窗。

### 3. 六大交互计算工具与自检清单 (`/tools/`)
1. 直播带宽与流量计算器 (`#bandwidth`)
2. 直播编码码率推荐器 (`#bitrate`)，支持一键复制 OBS JSON 配置
3. 跨境文件传输时间计算器 (`#transfer`)
4. 企业出海网络成本结构估算器 (`#network-cost`)
5. AI 团队订阅与 API 成本估算器 (`#ai-cost`)
6. 独立站性能与 SEO/GEO 24 项检查清单 (`#site-checklist`)，支持 `localStorage` 持久化及导出 `.md` / `.json` 巡检报告

### 4. 160 篇初始内容生产与进度台账
- `ARTICLE-BACKLOG.md` 中的 **160 篇** 文章全部逐篇研究、核验官方来源并落盘为完整 MDX 文档（`content/articles/` 下 7 个子目录），零空白或占位内容。
- 稳定任务账本 `data/backlog-state.json`（`art-001` ~ `art-160`）与关键词地图 `data/keyword-map.json` 严格执行“一意图一主 URL”。

### 5. 每周自动更新与安全运维管线
- **工作流**：`.github/workflows/weekly-content.yml`（每周一 `01:00 UTC` / 北京时间 `09:00` 触发，或手动 `workflow_dispatch`）与备用 `scripts/cron-weekly.sh`（支持 Linux `flock` / macOS 原子锁）。
- **核心脚本**：
  - `npm run content:bootstrap`（支持 `--limit`、`--from`、`--resume`、`--sync-existing`、`--dry-run`）
  - `npm run content:weekly`（每周生成最多 5 篇候选入 `content/review-queue/` 人工审核队列 + 复核最多 10 篇旧文；仅实质修改才更新 `dateModified`；输出脱敏周报 `reports/weekly/YYYY-MM-DD.json`）
  - `npm run content:validate`（标题归一化查重、正文近似查重、对比桌面 4 套旧站 125 篇文章、MDX 安全白名单、一意图一主 URL、商业披露与合规词检查）
  - `npm run content:links`（全站静态 HTML 与内链可达性、图片与 SVG 无障碍属性检查，支持 `--check-external`）
  - `npm run content:submit`（支持 IndexNow、Bing Webmaster Tools URL Submission API、百度搜索资源平台普通收录接口，仅提交已审核发布且变更的 URL）
  - `npm run content:rollback`（支持 `--snapshot`、`--list`、`--to <snapshot>` 安全快照回滚）

---

## 二、待配置阻塞清单（上线及自动化运行前必配）

由于当前本地工作区未注入生产级 API 密钥、正式公网域名及 GitHub 仓库凭据，以下真实外部调用已按安全规范阻断并跳过（未做任何伪造执行），上线前请在 **`.env`** 或 **GitHub Repository Settings → Secrets / Variables** 中配置：

| 配置项 | 归属类型 | 用途 | 缺失影响 |
| :--- | :--- | :--- | :--- |
| `AI_API_KEY` | GitHub Secret / `.env` | OpenAI 兼容接口密钥 | 缺失时 `content:weekly` 与 `content:bootstrap` AI 生成自动阻断并记录 `skipped_missing_api_key` |
| `AI_BASE_URL` / `AI_MODEL` | GitHub Variable / `.env` | 模型服务端点与模型名（默认 `https://api.openai.com/v1` / `gpt-4o-mini`） | 需与您实际使用的模型服务商对齐 |
| `MAX_WEEKLY_COST`、`AI_INPUT_COST_PER_1M`、`AI_OUTPUT_COST_PER_1M` | GitHub Variable / `.env` | 每周最高 AI 预算上限（美元）及 Token 单价 | 未配置或不可核算时触发预算熔断并停止模型调用 |
| `SITE_URL` | GitHub Variable / `.env` | 正式线上 HTTPS 域名（如 `https://your-domain.com`） | 影响 `canonical`、`sitemap.xml`、`robots.txt` 与 IndexNow 提交校验 |
| `INDEXNOW_KEY` (+ `public/<key>.txt`) | GitHub Secret + 静态密钥文件 | Bing / IndexNow 实时索引推送验证 | 缺失时自动跳过 IndexNow 提交 |
| `BING_WEBMASTER_API_KEY` | GitHub Secret | Bing Webmaster Tools URL Submission API | 缺失时自动跳过 Bing API 提交 |
| `BAIDU_PUSH_SITE`、`BAIDU_PUSH_TOKEN` | GitHub Variable + Secret | 百度搜索资源平台普通收录实时推送 | 缺失时自动跳过百度主动推送 |
| 托管平台与 Git 远端仓库 | 部署凭据 | 绑定 Vercel / Cloudflare Pages / Nginx 并关联 GitHub PR 审核流 | 需推送代码至您的 GitHub 仓库以激活 Actions 定时工作流与 PR 审校 |
