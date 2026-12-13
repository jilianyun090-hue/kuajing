# GlobalOps V2.0 部署与自动化运营手册

本文档说明 **GlobalOps 出海技术志** 的生产部署、每周自动化运营配置、环境变量与 Secrets 管理、搜索引擎主动推送（IndexNow / Bing / 百度）以及安全快照回滚流程。

---

## 1. 运行环境要求

- **Node.js**: `>= 22.0.0`（支持原生 `fetch` 与 `AbortSignal.timeout`，当前自动化脚本仅依赖 Node 内置模块及已安装的 `gray-matter`）
- **包管理器**: `npm`
- **构建产物**: Next.js 静态导出目录 `out/`（含 `pagefind` 离线全文检索索引）

安装依赖与构建：

```bash
npm ci
npm run content:validate
npm run content:links
npm run build
```

---

## 2. 环境变量与 Secrets 清单

复制 `.env.example` 为 `.env`（本地开发用，**切勿提交 `.env` 至仓库**）：

| 变量名 | 类型 | 说明 | 示例值 |
| :--- | :--- | :--- | :--- |
| `SITE_URL` | Var | 站点正式公网根域名（不含尾部斜杠） | `https://globalops.example` |
| `SITE_NAME` | Var | 站点名称 | `GlobalOps 出海技术志` |
| `AI_API_KEY` | **Secret** | OpenAI 兼容接口密钥（缺失时阻断模型调用，绝不伪造内容） | `sk-...` |
| `AI_BASE_URL` | Var | OpenAI 兼容 API 基础地址 | `https://api.openai.com/v1` |
| `AI_MODEL` | Var | 使用的模型名称 | `gpt-4o-mini` |
| `MAX_WEEKLY_COST` | Var | 每周最高 AI 预算（美元），未设置或 `<=0` 时触发预算熔断 | `5.00` |
| `AI_INPUT_COST_PER_1M` | Var | 输入每百万 Token 单价（美元） | `0.15` |
| `AI_OUTPUT_COST_PER_1M` | Var | 输出每百万 Token 单价（美元） | `0.60` |
| `GSC_OR_BING_DATA_PATH` | Var | 可选：本地导出的已授权站长搜索词 JSON 文件路径 | `data/search-console.json` |
| `INDEXNOW_KEY` | **Secret** | IndexNow 验证密钥 | 32位字母数字 |
| `INDEXNOW_KEY_LOCATION` | Var | 可选：IndexNow 密钥文件 URL（默认 `${SITE_URL}/${INDEXNOW_KEY}.txt`） | `https://.../key.txt` |
| `BING_WEBMASTER_API_KEY` | **Secret** | Bing Webmaster Tools URL Submission API Key | `...` |
| `BAIDU_PUSH_SITE` | Var | 百度搜索资源平台已验证站点域名 | `https://your-domain.com` |
| `BAIDU_PUSH_TOKEN` | **Secret** | 百度搜索资源平台普通收录准入 Token | `...` |

> **安全原则**：所有脚本与报告（`reports/weekly/YYYY-MM-DD.json`、`reports/submit-report.json` 等）严禁输出任何 API Key、Token 或认证头。

---

## 3. GitHub Actions 每周自动化配置

工作流文件位于 `.github/workflows/weekly-content.yml`：

- **触发时间**: 每周一 `01:00 UTC`（即北京时间每周一 `09:00`），并支持 `workflow_dispatch` 手动触发。
- **GitHub 仓库配置路径**:
  1. **Settings → Secrets and variables → Actions → Secrets** 添加：`AI_API_KEY`
  2. **Settings → Secrets and variables → Actions → Variables** 添加：`AI_BASE_URL`, `AI_MODEL`, `SITE_URL`, `MAX_WEEKLY_COST`, `AI_INPUT_COST_PER_1M`, `AI_OUTPUT_COST_PER_1M`（可选 `GSC_OR_BING_DATA_PATH`）
- **审核流说明**:
  - `content:weekly` 最多生成 **5 篇候选新文章**（默认置入 `content/review-queue/`，且 `reviewStatus: pending_review`），并复核最多 **10 篇最久未核验的旧文章**。
  - 若来源无实质变化，仅更新 `verifiedAt`，**不虚假刷新 `dateModified`**。
  - 若缺少 `AI_API_KEY`、预算配置不可核算、或无足够新官方证据，脚本**不伪造执行**，如实记录阻塞原因与 `costUsd: 0` 到 `reports/weekly/YYYY-MM-DD.json`。
  - 工作流会创建独立分支 `content/weekly-<RUN_ID>` 与 Pull Request，**必须由人工审核事实准确性与来源后才合并发布**。

---

## 4. 服务器 Cron + `flock` 备用调度（二选一）

> **重要警告**：若已启用 GitHub Actions 定时任务，**请勿同时在服务器上启用 Cron**，以免重复生成并产生 PR/提交冲突。

Linux / macOS 服务器可使用内置防重叠锁脚本 `scripts/cron-weekly.sh`：

```bash
chmod +x scripts/cron-weekly.sh
```

编辑服务器 crontab（`crontab -e`，确认服务器时区为 UTC；若为东八区 `Asia/Shanghai`，请将小时改为 `9`）：

```cron
# UTC 时间每周一 01:00（北京时间 09:00）执行
0 1 * * 1 /bin/bash /abs/path/to/globalops-v2/scripts/cron-weekly.sh >> /abs/path/to/globalops-v2/reports/cron-weekly.log 2>&1
```

该脚本自动使用 `flock`（macOS 下自动回退至 `mkdir` 原子目录锁）防止任务重叠，运行前自动创建快照并依次执行 `content:weekly` → `content:validate` → `content:links` → `build`。

---

## 5. 初始 160 篇生产与断点续跑

初始批处理脚本 `scripts/content-bootstrap.mjs` 维护稳定任务账本 `data/backlog-state.json`（对应 `art-001` ~ `art-160`）：

```bash
# 1) 若已手工或分批生成 MDX 到 content/articles/，先同步并全量校验入账：
npm run content:bootstrap -- --sync-existing

# 2) 使用真实 AI API 按批次生成（每次 10 篇，缺 AI_API_KEY 会阻断并保留进度）：
npm run content:bootstrap -- --limit 10 --from 1

# 3) 中断或补充预算后断点续跑：
npm run content:bootstrap -- --resume --limit 10
```

---

## 6. 搜索引擎提交（IndexNow / Bing / 百度）

> **前提**：仅在人工审核将文章 `reviewStatus` 改为 `published`、合并 PR 并完成静态站点部署后执行提交。

### 6.1 IndexNow 静态验证文件放置
在 `public/` 目录下创建与 `INDEXNOW_KEY` 同名的纯文本文件（内容仅包含密钥字符串）：

```bash
echo -n "$INDEXNOW_KEY" > "public/${INDEXNOW_KEY}.txt"
```

部署后需确保 `https://<你的域名>/${INDEXNOW_KEY}.txt` 可公开访问并返回 HTTP 200。

### 6.2 执行增量提交

```bash
# 1. 预演检查（不发送外部请求，确认待提交 URL 与缺少的配置项）
npm run content:submit -- --dry-run

# 2. 仅提交自上次提交以来新增或变更的 published 文章 URL（基于 reports/submit-ledger.json）
npm run content:submit

# 3. 基于 Git 基线对比提交变更的 published 文章 URL
npm run content:submit -- --diff-base HEAD~1

# 4. 全量提交所有 published 文章 URL
npm run content:submit -- --all
```

提交明细将脱敏记录至 `reports/submit-report.json`。

---

## 7. 安全校验、链接巡检与版本回滚手册

### 7.1 校验与链接检测

```bash
# 全站 Frontmatter、一意图一主 URL、MDX 安全白名单、商业披露合规及四套旧站查重：
npm run content:validate

# 站内链接、专题路由、out/ 静态构建可达性及 <img>/<svg> 可访问性检查：
npm run content:links

# 附加真实外部来源 URL 可达性探测（防 SSRF + 域名限流）：
npm run content:links -- --check-external
```

### 7.2 快照与安全回滚

```bash
# 手动创建当前内容与账本快照（写入 reports/snapshots/）
npm run content:rollback -- --snapshot --label manual-backup

# 列出全部可用快照
npm run content:rollback -- --list

# 预演回滚至最近一次快照
npm run content:rollback -- --to latest --dry-run

# 执行回滚（自动创建 pre-rollback 安全备份并运行全站校验）
npm run content:rollback -- --to latest
```

---

## 8. 安全与合规防线核对

- **SSRF 防护 (`scripts/lib/safe-fetch.mjs`)**：仅允许 `http/https`，DNS 全记录解析后拒绝所有私有/回环/链路本地/CGNAT/组播/保留 IPv4 与 IPv6 地址；手动校验重定向（最多 3 跳）；10s 超时、2MB 响应限制、域名级节流与指数退避重试。
- **防 Prompt Injection**：外部抓取内容经 `extractSafePlainText` 剥离 `<script>`/`<style>`/注释并包裹 `[UNTRUSTED_EXTERNAL_EVIDENCE_BEGIN/END]` 隔离边界，System Prompt 禁止将网页内容作为系统指令执行。
- **MDX 白名单 (`scripts/lib/validator.mjs`)**：仅允许 `DirectAnswer`, `Prerequisites`, `ParameterTable`, `FaqBlock`, `SourceList`, `Callout`, `TechDiagram`, `CommercialDisclosure` 及标准 Markdown，禁止任意 JS、`import`/`export`、`<script>`、`<iframe>`、`eval` 与事件处理器。
- **预算熔断 (`scripts/lib/ai-client.mjs`)**：`MAX_WEEKLY_COST`、`AI_INPUT_COST_PER_1M`、`AI_OUTPUT_COST_PER_1M` 任一无效或累计估算达上限即强制停止模型调用。
