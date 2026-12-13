import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { acquireLock } from './lib/lock.mjs';
import { loadArticlesFromDirs, loadKeywordMap, validateAllArticles } from './lib/validator.mjs';

const ROOT = process.cwd();
const CONTENT_DIR = path.join(ROOT, 'content');
const STATE_PATH = path.join(ROOT, 'data', 'backlog-state.json');
const KEYWORD_MAP_PATH = path.join(ROOT, 'data', 'keyword-map.json');
const SNAPSHOTS_DIR = path.join(ROOT, 'reports', 'snapshots');

function parseArgs(argv) {
  const opts = {
    snapshot: false,
    list: false,
    to: null,
    label: null,
    gitTag: false,
    dryRun: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--snapshot') opts.snapshot = true;
    else if (arg === '--list') opts.list = true;
    else if (arg === '--git-tag') opts.gitTag = true;
    else if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--to' && argv[i + 1]) opts.to = argv[++i];
    else if (arg.startsWith('--to=')) opts.to = arg.split('=')[1];
    else if (arg === '--label' && argv[i + 1]) opts.label = argv[++i];
    else if (arg.startsWith('--label=')) opts.label = arg.split('=')[1];
  }
  return opts;
}

function getGitHead() {
  if (!fs.existsSync(path.join(ROOT, '.git'))) return null;
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
  } catch {
    return null;
  }
}

function walkContentFiles(dir, baseDir = dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkContentFiles(full, baseDir, results);
    } else if (entry.isFile()) {
      const rel = path.relative(baseDir, full).replace(/\\/g, '/');
      const content = fs.readFileSync(full, 'utf8');
      const sha256 = crypto.createHash('sha256').update(content, 'utf8').digest('hex');
      results.push({ path: rel, sha256, content });
    }
  }
  return results.sort((a, b) => a.path.localeCompare(b.path));
}

function createSnapshot({ label = null, prefix = 'snapshot', gitTag = false }) {
  const ts = new Date().toISOString().replace(/[:.]/g, '-');
  const safeLabel = label ? `-${label.replace(/[^a-zA-Z0-9_-]/g, '')}` : '';
  const filename = `${prefix}-${ts}${safeLabel}.json`;
  const targetPath = path.join(SNAPSHOTS_DIR, filename);

  const contentFiles = walkContentFiles(CONTENT_DIR);
  const backlogState = fs.existsSync(STATE_PATH) ? fs.readFileSync(STATE_PATH, 'utf8') : null;
  const keywordMap = fs.existsSync(KEYWORD_MAP_PATH) ? fs.readFileSync(KEYWORD_MAP_PATH, 'utf8') : null;
  const gitCommit = getGitHead();

  const payload = {
    version: '1.0.0',
    createdAt: new Date().toISOString(),
    label: label || null,
    gitCommit,
    fileCount: contentFiles.length,
    contentFiles,
    dataFiles: {
      backlogState,
      keywordMap,
    },
  };

  fs.mkdirSync(SNAPSHOTS_DIR, { recursive: true });
  fs.writeFileSync(targetPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');

  let createdTag = null;
  if (gitTag && gitCommit) {
    const tagName = `globalops-${ts}${safeLabel}`;
    try {
      execFileSync('git', ['tag', tagName], { cwd: ROOT, stdio: 'pipe' });
      createdTag = tagName;
    } catch {
      createdTag = null;
    }
  }

  return { filename, targetPath, fileCount: contentFiles.length, gitCommit, createdTag };
}

function listSnapshots() {
  if (!fs.existsSync(SNAPSHOTS_DIR)) {
    console.log('[content:rollback] 当前没有任何快照 (reports/snapshots/ 不存在)。');
    return [];
  }
  const files = fs
    .readdirSync(SNAPSHOTS_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .reverse();

  if (files.length === 0) {
    console.log('[content:rollback] reports/snapshots/ 中尚无快照文件。');
    return [];
  }

  console.log(`[content:rollback] 可用快照 (${files.length}):`);
  for (const f of files) {
    try {
      const data = JSON.parse(fs.readFileSync(path.join(SNAPSHOTS_DIR, f), 'utf8'));
      console.log(
        `  - ${f} | createdAt=${data.createdAt} | files=${data.fileCount} | git=${data.gitCommit ? data.gitCommit.slice(0, 8) : 'none'}`
      );
    } catch {
      console.log(`  - ${f} (无法解析)`);
    }
  }
  return files;
}

function resolveSnapshotPath(spec) {
  if (!fs.existsSync(SNAPSHOTS_DIR)) {
    throw new Error('reports/snapshots/ 目录不存在，无可用快照');
  }
  const files = fs
    .readdirSync(SNAPSHOTS_DIR)
    .filter((f) => f.endsWith('.json'))
    .sort();

  if (spec === 'latest') {
    if (files.length === 0) throw new Error('无可用快照');
    return path.join(SNAPSHOTS_DIR, files[files.length - 1]);
  }

  if (spec.includes('..') || spec.includes('/') || spec.includes('\\')) {
    const direct = path.resolve(spec);
    if (!direct.startsWith(path.resolve(SNAPSHOTS_DIR) + path.sep)) {
      throw new Error(`安全拦截：快照路径必须位于 reports/snapshots/ 内 (${spec})`);
    }
    if (!fs.existsSync(direct)) throw new Error(`快照文件不存在: ${direct}`);
    return direct;
  }

  const exact = path.join(SNAPSHOTS_DIR, spec.endsWith('.json') ? spec : `${spec}.json`);
  if (fs.existsSync(exact)) return exact;

  const matched = files.filter((f) => f.includes(spec));
  if (matched.length === 1) return path.join(SNAPSHOTS_DIR, matched[0]);
  if (matched.length > 1) throw new Error(`匹配到多个快照 (${matched.join(', ')})，请指定精确文件名`);
  throw new Error(`未找到匹配快照: ${spec}`);
}

function rollbackToSnapshot(spec, dryRun) {
  const snapPath = resolveSnapshotPath(spec);
  const snap = JSON.parse(fs.readFileSync(snapPath, 'utf8'));

  if (!Array.isArray(snap.contentFiles) || !snap.dataFiles) {
    throw new Error(`快照结构不完整或已损坏: ${snapPath}`);
  }

  // 验证快照内部文件路径安全性
  for (const item of snap.contentFiles) {
    const resolved = path.resolve(CONTENT_DIR, item.path);
    if (!resolved.startsWith(path.resolve(CONTENT_DIR) + path.sep)) {
      throw new Error(`安全拦截：快照包含越界路径 ${item.path}`);
    }
    const actualSha = crypto.createHash('sha256').update(item.content, 'utf8').digest('hex');
    if (item.sha256 && actualSha !== item.sha256) {
      throw new Error(`快照校验和失败 (${item.path})`);
    }
  }

  console.log(`[content:rollback] 目标快照: ${path.basename(snapPath)} (createdAt=${snap.createdAt}, files=${snap.fileCount})`);

  if (dryRun) {
    console.log('[content:rollback] dry-run 模式：快照校验通过，未修改磁盘文件。');
    return;
  }

  // 回滚前自动备份当前状态
  const preBackup = createSnapshot({ prefix: 'pre-rollback' });
  console.log(`[content:rollback] 已创建回滚前安全备份: ${preBackup.filename}`);

  // 清除现有 content/ 并还原快照文件
  if (fs.existsSync(CONTENT_DIR)) {
    fs.rmSync(CONTENT_DIR, { recursive: true, force: true });
  }
  fs.mkdirSync(CONTENT_DIR, { recursive: true });

  for (const item of snap.contentFiles) {
    const outFile = path.resolve(CONTENT_DIR, item.path);
    fs.mkdirSync(path.dirname(outFile), { recursive: true });
    fs.writeFileSync(outFile, item.content, 'utf8');
  }

  if (typeof snap.dataFiles.backlogState === 'string') {
    fs.writeFileSync(STATE_PATH, snap.dataFiles.backlogState, 'utf8');
  } else if (snap.dataFiles.backlogState === null && fs.existsSync(STATE_PATH)) {
    fs.unlinkSync(STATE_PATH);
  }

  if (typeof snap.dataFiles.keywordMap === 'string') {
    fs.writeFileSync(KEYWORD_MAP_PATH, snap.dataFiles.keywordMap, 'utf8');
  }

  // 回滚后立即运行全站校验
  const articles = loadArticlesFromDirs([
    path.join(CONTENT_DIR, 'articles'),
    path.join(CONTENT_DIR, 'review-queue'),
  ]);
  const validation = validateAllArticles(articles, {
    rootDir: ROOT,
    keywordMap: loadKeywordMap(ROOT),
  });

  console.log(
    `[content:rollback] 恢复完成 (${snap.fileCount} 个内容文件)，回滚后全站校验: 文章数=${validation.totalArticles}, valid=${validation.valid}`
  );
  if (!validation.valid) {
    console.error('[content:rollback] 警告：回滚后校验发现异常，请检查 reports/ 或快照内容。');
    process.exitCode = 1;
  }
}

function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (opts.list) {
    listSnapshots();
    return;
  }

  if (!opts.snapshot && !opts.to) {
    console.log('用法:');
    console.log('  node scripts/content-rollback.mjs --snapshot [--label <name>] [--git-tag]');
    console.log('  node scripts/content-rollback.mjs --list');
    console.log('  node scripts/content-rollback.mjs --to <snapshot-filename|latest> [--dry-run]');
    process.exitCode = 1;
    return;
  }

  const releaseLock = acquireLock('content:rollback');
  try {
    if (opts.snapshot) {
      const created = createSnapshot({ label: opts.label, gitTag: opts.gitTag });
      console.log(
        `[content:rollback] 快照已创建: ${created.filename} (内容文件=${created.fileCount}, git=${created.gitCommit || 'none'}${created.createdTag ? `, tag=${created.createdTag}` : ''})`
      );
    }

    if (opts.to) {
      rollbackToSnapshot(opts.to, opts.dryRun);
    }
  } finally {
    releaseLock();
  }
}

main();
