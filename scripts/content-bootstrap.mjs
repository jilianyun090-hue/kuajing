import fs from 'node:fs';
import path from 'node:path';
import { AiBudgetTracker } from './lib/ai-client.mjs';
import {
  fetchOfficialFeedSafe,
  generateArticleDraftWithAi,
  loadOfficialFeeds,
} from './lib/article-generator.mjs';
import {
  checkCandidateDuplicate,
  loadInternalCorpus,
  loadLegacyCorpus,
} from './lib/dedupe.mjs';
import { acquireLock } from './lib/lock.mjs';
import {
  computeContentHash,
  loadArticlesFromDirs,
  loadKeywordMap,
  validateSingleArticle,
} from './lib/validator.mjs';

const ROOT = process.cwd();
const SEED_PATH = path.join(ROOT, 'data', 'backlog-seed.json');
const STATE_PATH = path.join(ROOT, 'data', 'backlog-state.json');
const ARTICLES_DIR = path.join(ROOT, 'content', 'articles');
const REVIEW_QUEUE_DIR = path.join(ROOT, 'content', 'review-queue');

function parseArgs(argv) {
  const opts = {
    limit: 10,
    from: 1,
    resume: false,
    syncExisting: false,
    dryRun: false,
  };

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--limit' && argv[i + 1]) {
      opts.limit = Math.max(1, Number.parseInt(argv[++i], 10) || 10);
    } else if (arg.startsWith('--limit=')) {
      opts.limit = Math.max(1, Number.parseInt(arg.split('=')[1], 10) || 10);
    } else if (arg === '--from' && argv[i + 1]) {
      opts.from = Math.max(1, Number.parseInt(argv[++i], 10) || 1);
    } else if (arg.startsWith('--from=')) {
      opts.from = Math.max(1, Number.parseInt(arg.split('=')[1], 10) || 1);
    } else if (arg === '--resume') {
      opts.resume = true;
    } else if (arg === '--sync-existing') {
      opts.syncExisting = true;
    } else if (arg === '--dry-run') {
      opts.dryRun = true;
    }
  }
  return opts;
}

function loadOrInitState() {
  if (fs.existsSync(STATE_PATH)) {
    return JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));
  }
  const seed = JSON.parse(fs.readFileSync(SEED_PATH, 'utf8'));
  const state = {
    version: '2.0.0',
    initializedAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    total: seed.total,
    tasks: seed.tasks.map((t) => ({
      ...t,
      status: t.status || 'pending',
      contentHash: null,
      verifiedAt: null,
      lastRunAt: null,
      error: null,
    })),
  };
  return state;
}

function saveState(state, dryRun = false) {
  state.updatedAt = new Date().toISOString();
  if (dryRun) return;
  fs.mkdirSync(path.dirname(STATE_PATH), { recursive: true });
  fs.writeFileSync(STATE_PATH, `${JSON.stringify(state, null, 2)}\n`, 'utf8');
}

function syncExistingArticles(state, keywordMap, dryRun) {
  const diskArticles = loadArticlesFromDirs([ARTICLES_DIR, REVIEW_QUEUE_DIR]);
  const byId = new Map();
  const bySlug = new Map();
  for (const art of diskArticles) {
    if (art.frontmatter?.id) byId.set(art.frontmatter.id, art);
    if (art.frontmatter?.slug) bySlug.set(art.frontmatter.slug, art);
  }

  let matched = 0;
  let validCount = 0;
  let invalidCount = 0;
  const nowIso = new Date().toISOString();

  for (const task of state.tasks) {
    const art = byId.get(task.id) || bySlug.get(task.slug);
    if (!art) continue;
    matched += 1;

    const val = validateSingleArticle(art, { keywordMap, minChineseChars: 600 });
    const actualHash = computeContentHash(art.content);
    task.contentHash = art.frontmatter?.contentHash || actualHash;
    task.verifiedAt = art.frontmatter?.verifiedAt || null;
    task.lastRunAt = nowIso;
    task.filePath = path.relative(ROOT, art.filePath).replace(/\\/g, '/');

    if (!val.valid) {
      task.status = 'failed';
      task.error = val.errors.join('; ');
      invalidCount += 1;
    } else if (art.frontmatter?.reviewStatus === 'published') {
      task.status = 'completed';
      task.error = null;
      validCount += 1;
    } else {
      task.status = 'pending_review';
      task.error = null;
      validCount += 1;
    }
  }

  saveState(state, dryRun);
  console.log(
    `[content:bootstrap --sync-existing] 磁盘扫描文章: ${diskArticles.length}, 匹配任务: ${matched}, 通过: ${validCount}, 失败: ${invalidCount}${dryRun ? ' (dry-run 未写入)' : ''}`
  );
  if (invalidCount > 0) {
    process.exitCode = 1;
  }
}

async function runGenerationBatch(state, opts, keywordMap) {
  // 断点续跑优先核验 AI_API_KEY 与预算，绝不伪造结果
  const tracker = new AiBudgetTracker(0);
  try {
    tracker.checkReadyAndBudget();
  } catch (err) {
    saveState(state, opts.dryRun);
    console.error(`[content:bootstrap] 阻塞 (${err.code || 'AI_CONFIG_ERROR'}): ${err.message}`);
    console.error('[content:bootstrap] 进度账本已保留于 data/backlog-state.json，配置完成后可使用 --resume 断点续跑。');
    process.exitCode = 1;
    return;
  }

  const pendingTasks = state.tasks.filter((t) => {
    if ((t.number || 0) < opts.from) return false;
    if (opts.resume) {
      return t.status === 'pending' || t.status === 'failed';
    }
    return t.status === 'pending';
  });

  const batch = pendingTasks.slice(0, opts.limit);
  if (batch.length === 0) {
    console.log('[content:bootstrap] 没有满足条件的待处理任务。');
    saveState(state, opts.dryRun);
    return;
  }

  console.log(`[content:bootstrap] 准备处理 ${batch.length} 篇任务 (from=#${opts.from}, limit=${opts.limit}, dryRun=${opts.dryRun})`);

  if (opts.dryRun) {
    for (const t of batch) {
      console.log(`  - [dry-run] ${t.id} (#${t.number}) ${t.title} -> ${t.filePath}`);
    }
    return;
  }

  const feeds = loadOfficialFeeds(ROOT);
  const feedEvidenceCache = new Map();
  const existingArticles = loadArticlesFromDirs([ARTICLES_DIR, REVIEW_QUEUE_DIR]);
  const corpus = [
    ...loadInternalCorpus(existingArticles),
    ...loadLegacyCorpus().items,
  ];
  const today = new Date().toISOString().slice(0, 10);

  let succeeded = 0;
  let failed = 0;

  for (const task of batch) {
    task.lastRunAt = new Date().toISOString();
    try {
      tracker.checkReadyAndBudget();

      // 抓取匹配的官方证据（同一源本批次缓存）
      const matchingFeeds = feeds
        .filter((f) => f.topics?.includes(task.topic) || f.categories?.includes(task.category))
        .slice(0, 2);

      const evidenceBlocks = [];
      for (const feed of matchingFeeds) {
        if (!feedEvidenceCache.has(feed.id)) {
          try {
            const fetched = await fetchOfficialFeedSafe(feed);
            feedEvidenceCache.set(feed.id, fetched.ok ? fetched.isolatedEvidence : '');
          } catch {
            feedEvidenceCache.set(feed.id, '');
          }
        }
        const ev = feedEvidenceCache.get(feed.id);
        if (ev) evidenceBlocks.push(ev);
      }

      const generated = await generateArticleDraftWithAi({
        tracker,
        task,
        evidenceBlocks,
        today,
        keywordMap,
      });

      const dupCheck = checkCandidateDuplicate(
        {
          slug: task.slug,
          title: task.title,
          directAnswer: generated.frontmatter.directAnswer,
          content: generated.body,
        },
        corpus
      );

      if (!generated.validation.valid || dupCheck.conflicts.length > 0) {
        const errs = [
          ...generated.validation.errors,
          ...dupCheck.conflicts.map((c) => c.message),
        ];
        task.status = 'failed';
        task.error = errs.join('; ');
        failed += 1;
        console.error(`[content:bootstrap] ${task.id} 校验/查重未通过: ${task.error}`);
      } else {
        const outFile = path.join(ROOT, task.filePath || path.join('content', 'articles', task.category, `${task.slug}.mdx`));
        fs.mkdirSync(path.dirname(outFile), { recursive: true });
        fs.writeFileSync(outFile, generated.mdx, 'utf8');

        task.status = 'pending_review';
        task.contentHash = generated.contentHash;
        task.verifiedAt = today;
        task.error = null;
        succeeded += 1;
        console.log(
          `[content:bootstrap] ${task.id} 已生成草稿 (${task.filePath})，费用 $${generated.aiUsage.costUsd.toFixed(6)}`
        );
      }
    } catch (err) {
      task.status = 'failed';
      task.error = `${err.code || 'ERROR'}: ${err.message}`;
      failed += 1;
      console.error(`[content:bootstrap] ${task.id} 失败: ${task.error}`);
      if (err.code === 'BUDGET_EXCEEDED' || err.code === 'MISSING_AI_API_KEY') {
        saveState(state, false);
        process.exitCode = 1;
        return;
      }
    }

    saveState(state, false);
  }

  console.log(
    `[content:bootstrap] 批次结束: 成功 ${succeeded}, 失败 ${failed}, 累计 AI 花费 $${tracker.totalCostUsd.toFixed(6)}`
  );
  if (failed > 0) process.exitCode = 1;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const releaseLock = acquireLock('content:bootstrap');
  try {
    const state = loadOrInitState();
    const keywordMap = loadKeywordMap(ROOT);

    if (opts.syncExisting) {
      syncExistingArticles(state, keywordMap, opts.dryRun);
    } else {
      await runGenerationBatch(state, opts, keywordMap);
    }
  } finally {
    releaseLock();
  }
}

main().catch((err) => {
  console.error('[content:bootstrap] 未捕获异常:', err);
  process.exitCode = 1;
});
