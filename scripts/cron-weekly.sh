#!/usr/bin/env bash
set -euo pipefail

# GlobalOps V2.0 每周自动化运营 Cron 备用脚本
# 推荐 Cron (服务器使用 UTC 时区，每周一 01:00 UTC = 北京时间 09:00):
#   0 1 * * 1 /bin/bash /path/to/repo/scripts/cron-weekly.sh >> /path/to/repo/reports/cron-weekly.log 2>&1
# 注意：严禁与 .github/workflows/weekly-content.yml 同时启用，避免重复生成或冲突提交。

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

mkdir -p "$ROOT_DIR/reports"
LOCK_FILE="$ROOT_DIR/.content-cron.lock"
LOCK_DIR="$ROOT_DIR/.content-cron.lock.d"

# 防重叠锁：Linux 优先使用 flock；macOS 等未安装 flock 时使用 mkdir 原子锁
if command -v flock >/dev/null 2>&1; then
  exec 9>"$LOCK_FILE"
  if ! flock -n 9; then
    echo "[$(date -u '+%Y-%m-%dT%H:%M:%SZ')] [cron-weekly] 检测到已有任务正在运行，本次跳过。"
    exit 0
  fi
else
  if ! mkdir "$LOCK_DIR" 2>/dev/null; then
    echo "[$(date -u '+%Y-%m-%dT%H:%M:%SZ')] [cron-weekly] 检测到已有任务锁 ($LOCK_DIR)，本次跳过。"
    exit 0
  fi
  echo "$$" > "$LOCK_DIR/pid"
  cleanup_lock() {
    rm -rf "$LOCK_DIR"
  }
  trap cleanup_lock EXIT INT TERM
fi

# 加载本地 .env（仅导出非空配置，不在日志中打印任何敏感密钥）
if [ -f "$ROOT_DIR/.env" ]; then
  set -a
  # shellcheck disable=SC1091
  source "$ROOT_DIR/.env"
  set +a
fi

echo "=== [$(date -u '+%Y-%m-%dT%H:%M:%SZ')] GlobalOps V2.0 每周自动运营开始 ==="

# 1. 创建运行前安全快照，保障可回滚
npm run content:rollback -- --snapshot --label pre-weekly

# 2. 执行每周内容复核与候选生成
npm run content:weekly

# 3. 全站内容、合规与查重校验
npm run content:validate

# 4. 全站内链与可访问性校验
npm run content:links

# 5. 静态站点构建与 Pagefind 索引（如设 SKIP_BUILD=1 可跳过）
if [ "${SKIP_BUILD:-0}" != "1" ]; then
  npm run build
fi

echo "=== [$(date -u '+%Y-%m-%dT%H:%M:%SZ')] 每周自动运营完成（待人工审核合并后再执行 content:submit） ==="
