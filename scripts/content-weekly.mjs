import fs from 'node:fs';
import path from 'node:path';
import { AiBudgetTracker, assertAiReady, getAiConfig } from './lib/ai-client.mjs';
import {
  fetchOfficialFeedSafe,
  generateArticleDraftWithAi,
  loadOfficialFeeds,
  serializeArticleMdx,
} from './lib/article-generator.mjs';
import {
  checkCandidateDuplicate,
  loadInternalCorpus,
  loadLegacyCorpus,
} from './lib/dedupe.mjs';
import { acquireLock } from './lib/lock.mjs';
import { extractSafePlainText, safeFetch } from './lib/safe-fetch.mjs';
import {
  loadArticlesFromDirs,
  loadKeywordMap,
  validateSingleArticle,
} from './lib/validator.mjs';

const ROOT = process.cwd();
const SEED_PATH = path.join(ROOT, 'data', 'backlog-seed.json');
const STATE_PATH = path.join(ROOT, 'data', 'backlog-state.json');
const ARTICLES_DIR = path.join(ROOT, 'content', 'articles');
const REVIEW_QUEUE_DIR = path.join(ROOT, 'content', 'review-queue');

const MAX_WEEKLY_CANDIDATES = 5;
const MAX_WEEKLY_REVIEWS = 10;

function parseArgs(argv) {
  const opts = {
    dryRun: false,
    strictAi: false,
    date: new Date().toISOString().slice(0, 10),
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--strict-ai') opts.strictAi = true;
    else if (arg === '--date' && argv[i + 1]) opts.date = argv[++i];
    else if (arg.startsWith('--date=')) opts.date = arg.split('=')[1];
  }
  return opts;
}

function loadBacklogTasks() {
  if (fs.existsSync(STATE_PATH)) {
    const state = JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));
    return state.tasks || [];
  }
  if (fs.existsSync(SEED_PATH)) {
    const seed = JSON.parse(fs.readFileSync(SEED_PATH, 'utf8'));
    return seed.tasks || [];
  }
  return [];
}

function loadOptionalSearchConsoleData() {
  const dataPath = (process.env.GSC_OR_BING_DATA_PATH || '').trim();
  if (!dataPath) {
    return {
      configured: false,
      status: 'not_configured',
      path: null,
      recordsCount: 0,
      topQueries: [],
    };
  }
  const resolved = path.isAbsolute(dataPath) ? dataPath : path.join(ROOT, dataPath);
  if (!fs.existsSync(resolved)) {
    return {
      configured: true,
      status: 'file_missing',
      path: dataPath,
      recordsCount: 0,
      topQueries: [],
    };
  }
  try {
    const raw = JSON.parse(fs.readFileSync(resolved, 'utf8'));
    const rows = Array.isArray(raw) ? raw : Array.isArray(raw?.rows) ? raw.rows : [];
    return {
      configured: true,
      status: 'loaded',
      path: dataPath,
      recordsCount: rows.length,
      topQueries: rows.slice(0, 20),
    };
  } catch (err) {
    return {
      configured: true,
      status: 'parse_error',
      path: dataPath,
      error: err.message,
      recordsCount: 0,
      topQueries: [],
    };
  }
}

async function fetchAllOfficialFeeds(feeds, dryRun) {
  const results = [];
  for (const feed of feeds) {
    if (dryRun) {
      // dry-run 下仅做前 2 个真实官方源连通探测（仍走 safeFetch），或全部探测以验证防 SSRF/抓取；
      // 为保证 --dry-run 快速稳定并避免外部网络不稳定拖慢太久，限制超时 5s 且不重试
      try {
        const res = await safeFetch(feed.url, {
          method: 'HEAD',
          timeoutMs: 5000,
          maxRedirects: 2,
          maxRetries: 0,
          minDomainIntervalMs: 500,
        });
        results.push({
          feedId: feed.id,
          url: feed.url,
          ok: res.status >= 200 && res.status < 400,
          status: res.status,
          entriesCount: 0,
          entries: [],
          isolatedEvidence: '',
          note: 'dry-run HEAD probe',
        });
      } catch (err) {
        results.push({
          feedId: feed.id,
          url: feed.url,
          ok: false,
          status: null,
          error: err.message,
          entriesCount: 0,
          entries: [],
          isolatedEvidence: '',
        });
      }
      continue;
    }

    try {
      const fetched = await fetchOfficialFeedSafe(feed);
      results.push({
        feedId: feed.id,
        url: fetched.url,
        ok: fetched.ok,
        status: fetched.status,
        entriesCount: fetched.entries.length,
        entries: fetched.entries,
        isolatedEvidence: fetched.isolatedEvidence,
      });
    } catch (err) {
      results.push({
        feedId: feed.id,
        url: feed.url,
        ok: false,
        status: null,
        error: err.message,
        entriesCount: 0,
        entries: [],
        isolatedEvidence: '',
      });
    }
  }
  return results;
}

async function reviewOldArticles({ articles, tracker, canUseAi, today, dryRun, keywordMap }) {
  const publishedOrExisting = [...articles].sort((a, b) => {
    const va = String(a.frontmatter?.verifiedAt || '1970-01-01');
    const vb = String(b.frontmatter?.verifiedAt || '1970-01-01');
    return va.localeCompare(vb);
  });

  const targets = publishedOrExisting.slice(0, MAX_WEEKLY_REVIEWS);
  const reviewed = [];
  const failures = [];

  for (const art of targets) {
    const fm = art.frontmatter;
    const sources = Array.isArray(fm.sources) ? fm.sources : [];
    const sourceChecks = [];
    let anySourceBroken = false;
    const evidenceSnippets = [];

    for (const src of sources) {
      if (!src?.url) continue;
      try {
        const res = await safeFetch(src.url, {
          method: 'GET',
          timeoutMs: 8000,
          maxBytes: 512 * 1024,
          maxRedirects: 3,
          maxRetries: 1,
          minDomainIntervalMs: 1000,
        });
        const ok = res.status >= 200 && res.status < 400;
        if (!ok) anySourceBroken = true;
        sourceChecks.push({ url: src.url, ok, status: res.status });
        if (ok && res.text) {
          evidenceSnippets.push(
            extractSafePlainText(res.text, { sourceUrl: res.url, maxChars: 1500, wrapIsolation: true })
          );
        }
      } catch (err) {
        anySourceBroken = true;
        sourceChecks.push({ url: src.url, ok: false, error: err.message });
      }
    }

    // 仅当存在来源异常/实质证据变化且允许调用 AI 时才修订正文并更新 dateModified
    // 若无实质变化，只更新 verifiedAt，绝不虚假刷新 dateModified
    if (!anySourceBroken) {
      if (!dryRun) {
        const updatedFm = { ...fm, verifiedAt: today };
        const { mdx } = serializeArticleMdx(updatedFm, art.content);
        fs.writeFileSync(art.filePath, mdx, 'utf8');
      }
      reviewed.push({
        id: fm.id,
        slug: fm.slug,
        action: 'verified_only',
        verifiedAt: today,
        dateModified: fm.dateModified,
        dateModifiedChanged: false,
        sourceChecks,
      });
      continue;
    }

    if (!canUseAi || dryRun) {
      failures.push({
        id: fm.id,
        slug: fm.slug,
        reason: dryRun ? 'dry_run_source_issue_detected' : 'source_unreachable_and_ai_unavailable',
        sourceChecks,
      });
      continue;
    }

    try {
      tracker.checkReadyAndBudget();
      const prompt = `以下文章的来源链接出现异常或需核验，请在不虚构事实的前提下审查并必要时更新正文（严格保持 MDX 安全白名单）。若无可靠新来源，请在 evidenceSummary 中如实说明限制。
文章标题: ${fm.title}
原 evidenceSummary: ${fm.evidenceSummary}
来源探测结果: ${JSON.stringify(sourceChecks)}
抓取摘要:\n${evidenceSnippets.join('\n') || '无可用正文摘要'}

请输出 JSON: {"substantiveChange": boolean, "evidenceSummary": "...", "body": "完整正文（仅在 substantiveChange=true 时修改）"}`;

      const res = await tracker.chatCompletion({
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.1,
        maxTokens: 3200,
        responseFormat: { type: 'json_object' },
      });

      const parsed = JSON.parse(res.content);
      const substantive = Boolean(parsed.substantiveChange && parsed.body);
      const nextBody = substantive ? String(parsed.body).trim() : art.content;
      const nextFm = {
        ...fm,
        verifiedAt: today,
        dateModified: substantive ? today : fm.dateModified,
        evidenceSummary: String(parsed.evidenceSummary || fm.evidenceSummary).trim(),
      };

      const candidateVal = validateSingleArticle(
        { filePath: art.filePath, frontmatter: nextFm, content: nextBody },
        { keywordMap, minChineseChars: 600 }
      );
      if (!candidateVal.valid) {
        failures.push({
          id: fm.id,
          slug: fm.slug,
          reason: `revision_validation_failed: ${candidateVal.errors.join('; ')}`,
          sourceChecks,
        });
        continue;
      }

      const { mdx } = serializeArticleMdx(nextFm, nextBody);
      fs.writeFileSync(art.filePath, mdx, 'utf8');
      reviewed.push({
        id: fm.id,
        slug: fm.slug,
        action: substantive ? 'substantive_update' : 'verified_with_note',
        verifiedAt: today,
        dateModified: nextFm.dateModified,
        dateModifiedChanged: substantive,
        sourceChecks,
      });
    } catch (err) {
      failures.push({
        id: fm.id,
        slug: fm.slug,
        reason: `${err.code || 'REVIEW_ERROR'}: ${err.message}`,
        sourceChecks,
      });
      if (err.code === 'BUDGET_EXCEEDED') break;
    }
  }

  return { reviewed, failures };
}

async function generateWeeklyCandidates({
  tasks,
  articles,
  legacyItems,
  feedResults,
  tracker,
  today,
  keywordMap,
}) {
  const existingIds = new Set(articles.map((a) => a.frontmatter?.id).filter(Boolean));
  const existingSlugs = new Set(articles.map((a) => a.frontmatter?.slug).filter(Boolean));
  const okFeeds = feedResults.filter((f) => f.ok && f.entriesCount > 0);

  // 如果没有足够新证据且所有初始任务已消耗，则允许零生成
  const pendingTasks = tasks.filter(
    (t) =>
      (t.status === 'pending' || t.status === 'failed') &&
      !existingIds.has(t.id) &&
      !existingSlugs.has(t.slug)
  );

  if (okFeeds.length === 0 && pendingTasks.length === 0) {
    return {
      generated: [],
      failures: [],
      note: '无新的官方更新证据且无待处理任务，本周零生成',
    };
  }

  // 优先挑选与本周正常抓到的官方更新源匹配的待写任务
  const activeTopics = new Set();
  const activeCategories = new Set();
  const allFeeds = loadOfficialFeeds(ROOT);
  for (const fr of okFeeds) {
    const meta = allFeeds.find((f) => f.id === fr.feedId);
    if (meta) {
      (meta.topics || []).forEach((t) => activeTopics.add(t));
      (meta.categories || []).forEach((c) => activeCategories.add(c));
    }
  }

  const prioritized = [
    ...pendingTasks.filter((t) => activeTopics.has(t.topic) || activeCategories.has(t.category)),
    ...pendingTasks.filter((t) => !activeTopics.has(t.topic) && !activeCategories.has(t.category)),
  ].slice(0, MAX_WEEKLY_CANDIDATES);

  const corpus = [...loadInternalCorpus(articles), ...legacyItems];
  const generated = [];
  const failures = [];

  for (const task of prioritized) {
    try {
      tracker.checkReadyAndBudget();

      const relatedFeeds = okFeeds
        .filter((fr) => {
          const meta = allFeeds.find((f) => f.id === fr.feedId);
          return meta && (meta.topics?.includes(task.topic) || meta.categories?.includes(task.category));
        })
        .slice(0, 2);

      // 若没有足够新证据匹配该选题，也遵循“没有足够新证据时允许少生成或零生成”
      if (relatedFeeds.length === 0) {
        failures.push({
          id: task.id,
          slug: task.slug,
          reason: 'skipped_insufficient_official_evidence',
        });
        continue;
      }

      const draft = await generateArticleDraftWithAi({
        tracker,
        task,
        evidenceBlocks: relatedFeeds.map((f) => f.isolatedEvidence).filter(Boolean),
        today,
        keywordMap,
      });

      const dup = checkCandidateDuplicate(
        {
          slug: task.slug,
          title: task.title,
          directAnswer: draft.frontmatter.directAnswer,
          content: draft.body,
        },
        corpus
      );

      if (!draft.validation.valid || dup.conflicts.length > 0) {
        failures.push({
          id: task.id,
          slug: task.slug,
          reason: 'validation_or_dedupe_failed',
          errors: [...draft.validation.errors, ...dup.conflicts.map((c) => c.message)],
        });
        continue;
      }

      fs.mkdirSync(REVIEW_QUEUE_DIR, { recursive: true });
      const queueFile = path.join(REVIEW_QUEUE_DIR, `${task.slug}.mdx`);
      fs.writeFileSync(queueFile, draft.mdx, 'utf8');

      generated.push({
        id: task.id,
        slug: task.slug,
        title: task.title,
        filePath: path.relative(ROOT, queueFile).replace(/\\/g, '/'),
        reviewStatus: 'pending_review',
        contentHash: draft.contentHash,
        costUsd: draft.aiUsage.costUsd,
      });
    } catch (err) {
      failures.push({
        id: task.id,
        slug: task.slug,
        reason: `${err.code || 'GENERATION_ERROR'}: ${err.message}`,
      });
      if (err.code === 'BUDGET_EXCEEDED') break;
    }
  }

  return { generated, failures, note: null };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const releaseLock = acquireLock('content:weekly');

  try {
    const today = opts.date;
    const reportPath = path.join(ROOT, 'reports', 'weekly', `${today}.json`);

    const articles = loadArticlesFromDirs([ARTICLES_DIR, REVIEW_QUEUE_DIR]);
    const publishedArticles = articles.filter((a) => a.frontmatter?.reviewStatus === 'published');
    const reviewQueueExisting = articles.filter((a) => a.frontmatter?.reviewStatus === 'pending_review');
    const backlogTasks = loadBacklogTasks();
    const keywordMap = loadKeywordMap(ROOT);
    const feeds = loadOfficialFeeds(ROOT);
    const searchConsole = loadOptionalSearchConsoleData();
    const legacyCorpus = loadLegacyCorpus();

    const aiConfig = getAiConfig();
    let aiStatus = 'ready';
    const blockedReasons = [];
    let canUseAi = true;

    try {
      assertAiReady(aiConfig);
    } catch (err) {
      canUseAi = false;
      if (err.code === 'MISSING_AI_API_KEY') {
        aiStatus = 'skipped_missing_api_key';
      } else if (err.code === 'BUDGET_CONFIG_INVALID' || err.code === 'BUDGET_PRICING_INVALID') {
        aiStatus = 'blocked_budget_config';
      } else {
        aiStatus = 'blocked_ai_error';
      }
      blockedReasons.push({
        code: err.code || 'AI_BLOCKED',
        message: err.message,
      });
    }

    const feedResults = await fetchAllOfficialFeeds(feeds, opts.dryRun);
    const tracker = new AiBudgetTracker(0);

    // 复核最久未核验文章（最多 10 篇）
    const reviewResult = await reviewOldArticles({
      articles: publishedArticles.length > 0 ? publishedArticles : articles,
      tracker,
      canUseAi,
      today,
      dryRun: opts.dryRun,
      keywordMap,
    });

    // 生成候选新文章（最多 5 篇，进 review-queue）
    let generationResult = {
      generated: [],
      failures: [],
      note: null,
    };

    if (!canUseAi) {
      generationResult.note = `AI 生成已跳过 (${aiStatus})，未伪造生成结果`;
    } else if (opts.dryRun) {
      generationResult.note = 'dry-run 模式：跳过模型 API 调用与文件写入';
    } else {
      generationResult = await generateWeeklyCandidates({
        tasks: backlogTasks,
        articles,
        legacyItems: legacyCorpus.items,
        feedResults,
        tracker,
        today,
        keywordMap,
      });
    }

    const updatedQueueFiles = fs.existsSync(REVIEW_QUEUE_DIR)
      ? loadArticlesFromDirs([REVIEW_QUEUE_DIR]).map((a) => ({
          id: a.frontmatter?.id || null,
          slug: a.frontmatter?.slug || null,
          title: a.frontmatter?.title || null,
          reviewStatus: a.frontmatter?.reviewStatus || 'pending_review',
          filePath: path.relative(ROOT, a.filePath).replace(/\\/g, '/'),
        }))
      : reviewQueueExisting.map((a) => ({
          id: a.frontmatter?.id || null,
          slug: a.frontmatter?.slug || null,
          title: a.frontmatter?.title || null,
          reviewStatus: a.frontmatter?.reviewStatus || 'pending_review',
          filePath: path.relative(ROOT, a.filePath).replace(/\\/g, '/'),
        }));

    // 报告中绝不写入任何密钥（仅输出脱敏配置状态）
    const report = {
      reportDate: today,
      generatedAt: new Date().toISOString(),
      dryRun: opts.dryRun,
      aiStatus,
      blocked: !canUseAi,
      blockedReasons,
      aiConfigSummary: {
        hasApiKey: Boolean(aiConfig.apiKey),
        baseUrl: aiConfig.baseUrl,
        model: aiConfig.model,
        maxWeeklyCostUsd: aiConfig.maxWeeklyCost,
        inputCostPer1M: aiConfig.inputCostPer1M,
        outputCostPer1M: aiConfig.outputCostPer1M,
      },
      cost: {
        totalCostUsd: tracker.totalCostUsd,
        callsCount: tracker.calls.length,
        calls: tracker.calls,
      },
      inventory: {
        totalDiskArticles: articles.length,
        publishedArticles: publishedArticles.length,
        pendingBacklogTasks: backlogTasks.filter((t) => t.status === 'pending').length,
      },
      officialFeeds: {
        totalConfigured: feeds.length,
        fetchedOk: feedResults.filter((f) => f.ok).length,
        results: feedResults.map((f) => ({
          feedId: f.feedId,
          url: f.url,
          ok: f.ok,
          status: f.status,
          entriesCount: f.entriesCount,
          error: f.error || null,
        })),
      },
      searchConsoleData: searchConsole,
      dedupeLimitations: legacyCorpus.limitations,
      legacySitesScanned: legacyCorpus.siteStats,
      candidates: {
        maxAllowed: MAX_WEEKLY_CANDIDATES,
        generatedCount: generationResult.generated.length,
        generated: generationResult.generated,
        failures: generationResult.failures,
        note: generationResult.note,
      },
      reviews: {
        maxAllowed: MAX_WEEKLY_REVIEWS,
        reviewedCount: reviewResult.reviewed.length,
        reviewed: reviewResult.reviewed,
        failures: reviewResult.failures,
      },
      reviewQueue: updatedQueueFiles,
    };

    fs.mkdirSync(path.dirname(reportPath), { recursive: true });
    fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');

    console.log(`[content:weekly] 周报已生成: ${reportPath}`);
    console.log(`[content:weekly] AI 状态: ${aiStatus}, 成本: $${tracker.totalCostUsd.toFixed(6)}`);
    if (!canUseAi) {
      for (const b of blockedReasons) {
        console.warn(`[content:weekly] [BLOCKED/${b.code}] ${b.message}`);
      }
      if (opts.strictAi) {
        process.exitCode = 1;
      }
    }
  } finally {
    releaseLock();
  }
}

main().catch((err) => {
  console.error('[content:weekly] 执行异常:', err);
  process.exitCode = 1;
});
