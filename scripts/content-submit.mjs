import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { safeFetch } from './lib/safe-fetch.mjs';
import { computeContentHash, loadArticlesFromDirs } from './lib/validator.mjs';

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, 'content', 'articles');
const REPORT_PATH = path.join(ROOT, 'reports', 'submit-report.json');
const LEDGER_PATH = path.join(ROOT, 'reports', 'submit-ledger.json');

function loadDotEnvIfPresent() {
  const envPath = path.join(ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

loadDotEnvIfPresent();

function parseArgs(argv) {
  const opts = {
    dryRun: false,
    all: false,
    diffBase: null,
    limit: null,
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--all') opts.all = true;
    else if (arg === '--diff-base' && argv[i + 1]) opts.diffBase = argv[++i];
    else if (arg.startsWith('--diff-base=')) opts.diffBase = arg.split('=')[1];
    else if (arg === '--limit' && argv[i + 1]) opts.limit = Math.max(1, Number.parseInt(argv[++i], 10) || 0);
    else if (arg.startsWith('--limit=')) opts.limit = Math.max(1, Number.parseInt(arg.split('=')[1], 10) || 0);
  }
  return opts;
}

function isPlaceholderSiteUrl(siteUrl) {
  if (!siteUrl) return true;
  try {
    const parsed = new URL(siteUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return true;
    const host = parsed.hostname.toLowerCase();
    return (
      host.endsWith('.example') ||
      host === 'example.com' ||
      host === 'localhost' ||
      host === '127.0.0.1'
    );
  } catch {
    return true;
  }
}

function loadPreviousLedger() {
  if (!fs.existsSync(LEDGER_PATH)) return {};
  try {
    return JSON.parse(fs.readFileSync(LEDGER_PATH, 'utf8'));
  } catch {
    return {};
  }
}

function getGitChangedFiles(diffBase) {
  if (!fs.existsSync(path.join(ROOT, '.git'))) return null;
  try {
    const out = execFileSync(
      'git',
      ['diff', '--name-only', diffBase, 'HEAD', '--', 'content/articles'],
      { cwd: ROOT, encoding: 'utf8' }
    );
    return new Set(
      out
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((rel) => path.resolve(ROOT, rel))
    );
  } catch {
    return null;
  }
}

function collectTargetArticles(opts) {
  const allArticles = loadArticlesFromDirs([ARTICLES_DIR]);
  const published = allArticles.filter((a) => a.frontmatter?.reviewStatus === 'published');

  if (opts.all) {
    return { mode: 'all_published', articles: published };
  }

  if (opts.diffBase) {
    const changedSet = getGitChangedFiles(opts.diffBase);
    if (changedSet !== null) {
      return {
        mode: `git_diff:${opts.diffBase}`,
        articles: published.filter((a) => changedSet.has(path.resolve(a.filePath))),
      };
    }
  }

  // 默认对比本地提交账本中的 contentHash，仅挑选新增或内容发生变化的 published 文章
  const ledger = loadPreviousLedger();
  const changed = published.filter((a) => {
    const key = `/${a.frontmatter.category}/${a.frontmatter.slug}/`;
    const actualHash = a.frontmatter.contentHash || computeContentHash(a.content);
    return ledger[key] !== actualHash;
  });

  // 长尾排障文章与重点文章优先推送，充分利用每日新站配额
  changed.sort((a, b) => {
    const score = (item) =>
      (item.frontmatter?.template === 'diagnostic' ? 4 : 0) +
      (item.frontmatter?.featured ? 2 : 0) +
      (item.frontmatter?.commercialDisclosure ? 1 : 0);
    return score(b) - score(a);
  });

  return { mode: 'incremental_ledger', articles: changed };
}

async function submitIndexNow({ siteUrl, urls, dryRun }) {
  const key = (process.env.INDEXNOW_KEY || '').trim();
  const missing = [];
  if (isPlaceholderSiteUrl(siteUrl)) missing.push('SITE_URL (需为真实公网域名)');
  if (!key) missing.push('INDEXNOW_KEY');

  if (missing.length > 0) {
    return { engine: 'indexnow', status: 'skipped_missing_config', missingConfig: missing };
  }
  if (urls.length === 0) {
    return { engine: 'indexnow', status: 'skipped_no_urls', submittedCount: 0 };
  }

  const parsedSite = new URL(siteUrl);
  const keyLocation = (process.env.INDEXNOW_KEY_LOCATION || `${siteUrl.replace(/\/+$/, '')}/${key}.txt`).trim();
  const payload = {
    host: parsedSite.hostname,
    key,
    keyLocation,
    urlList: urls,
  };

  if (dryRun) {
    return {
      engine: 'indexnow',
      status: 'dry_run',
      endpoint: 'https://api.indexnow.org/indexnow',
      urlCount: urls.length,
    };
  }

  try {
    const res = await safeFetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify(payload),
      timeoutMs: 10000,
      maxRetries: 2,
      allowHttp: false,
    });
    return {
      engine: 'indexnow',
      status: res.ok ? 'submitted' : 'failed',
      httpStatus: res.status,
      submittedCount: res.ok ? urls.length : 0,
      responseSnippet: res.text.slice(0, 300),
    };
  } catch (err) {
    return {
      engine: 'indexnow',
      status: 'error',
      error: err.message,
      submittedCount: 0,
    };
  }
}

async function submitBingWebmaster({ siteUrl, urls, dryRun }) {
  const apiKey = (process.env.BING_WEBMASTER_API_KEY || '').trim();
  const missing = [];
  if (isPlaceholderSiteUrl(siteUrl)) missing.push('SITE_URL (需为真实公网域名)');
  if (!apiKey) missing.push('BING_WEBMASTER_API_KEY');

  if (missing.length > 0) {
    return { engine: 'bing_webmaster', status: 'skipped_missing_config', missingConfig: missing };
  }
  if (urls.length === 0) {
    return { engine: 'bing_webmaster', status: 'skipped_no_urls', submittedCount: 0 };
  }

  const endpoint = `https://ssl.bing.com/webmaster/api.svc/json/SubmitUrlbatch?apikey=${encodeURIComponent(apiKey)}`;
  const redactedEndpoint = 'https://ssl.bing.com/webmaster/api.svc/json/SubmitUrlbatch?apikey=[REDACTED]';

  if (dryRun) {
    return {
      engine: 'bing_webmaster',
      status: 'dry_run',
      endpoint: redactedEndpoint,
      urlCount: urls.length,
    };
  }

  try {
    const res = await safeFetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        siteUrl: siteUrl.replace(/\/+$/, ''),
        urlList: urls,
      }),
      timeoutMs: 10000,
      maxRetries: 2,
      allowHttp: false,
    });
    return {
      engine: 'bing_webmaster',
      status: res.ok ? 'submitted' : 'failed',
      httpStatus: res.status,
      submittedCount: res.ok ? urls.length : 0,
      responseSnippet: res.text.slice(0, 300),
    };
  } catch (err) {
    return {
      engine: 'bing_webmaster',
      status: 'error',
      error: err.message,
      submittedCount: 0,
    };
  }
}

async function submitBaidu({ siteUrl, urls, dryRun }) {
  const site = (process.env.BAIDU_PUSH_SITE || siteUrl || 'https://kuajing.blog').trim();
  const token = (process.env.BAIDU_PUSH_TOKEN || '').trim();
  const missing = [];
  if (!site || isPlaceholderSiteUrl(site.startsWith('http') ? site : `https://${site}`)) {
    missing.push('BAIDU_PUSH_SITE');
  }
  if (!token) missing.push('BAIDU_PUSH_TOKEN');

  if (missing.length > 0) {
    return { engine: 'baidu', status: 'skipped_missing_config', missingConfig: missing };
  }
  if (urls.length === 0) {
    return { engine: 'baidu', status: 'skipped_no_urls', submittedCount: 0 };
  }

  const endpoint = `http://data.zz.baidu.com/urls?site=${encodeURIComponent(site)}&token=${encodeURIComponent(token)}`;
  const redactedEndpoint = `http://data.zz.baidu.com/urls?site=${encodeURIComponent(site)}&token=[REDACTED]`;

  if (dryRun) {
    return {
      engine: 'baidu',
      status: 'dry_run',
      endpoint: redactedEndpoint,
      urlCount: urls.length,
    };
  }

  try {
    const res = await safeFetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain' },
      body: urls.join('\n'),
      timeoutMs: 10000,
      maxRetries: 2,
      allowHttp: true,
    });
    let parsedRes = null;
    try {
      parsedRes = JSON.parse(res.text);
    } catch {
      parsedRes = null;
    }
    const actualSuccess =
      res.ok && parsedRes && typeof parsedRes.success === 'number'
        ? parsedRes.success
        : res.ok
          ? urls.length
          : 0;
    return {
      engine: 'baidu',
      status: res.ok ? 'submitted' : 'failed',
      httpStatus: res.status,
      submittedCount: actualSuccess,
      remainQuota: parsedRes && typeof parsedRes.remain === 'number' ? parsedRes.remain : null,
      responseSnippet: res.text.slice(0, 300),
    };
  } catch (err) {
    return {
      engine: 'baidu',
      status: 'error',
      error: err.message,
      submittedCount: 0,
    };
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const rawSiteUrl = (process.env.SITE_URL || 'https://kuajing.blog').trim().replace(/\/+$/, '');
  const siteUrlValid = !isPlaceholderSiteUrl(rawSiteUrl);
  const effectiveBase = siteUrlValid ? rawSiteUrl : 'https://unconfigured.invalid';

  const { mode, articles } = collectTargetArticles(opts);
  const effectiveLimit = opts.limit || (Number.parseInt(process.env.BAIDU_PUSH_LIMIT || '', 10) || null);
  const selectedArticles = effectiveLimit ? articles.slice(0, effectiveLimit) : articles;
  const urlItems = selectedArticles.map((a) => {
    const route = `/${a.frontmatter.category}/${a.frontmatter.slug}/`;
    const hash = a.frontmatter.contentHash || computeContentHash(a.content);
    return {
      id: a.frontmatter.id,
      route,
      fullUrl: `${effectiveBase}${route}`,
      contentHash: hash,
    };
  });

  const urlsToSubmit = siteUrlValid ? urlItems.map((u) => u.fullUrl) : [];

  const results = [
    await submitIndexNow({ siteUrl: rawSiteUrl, urls: urlsToSubmit, dryRun: opts.dryRun }),
    await submitBingWebmaster({ siteUrl: rawSiteUrl, urls: urlsToSubmit, dryRun: opts.dryRun }),
    await submitBaidu({ siteUrl: rawSiteUrl, urls: urlsToSubmit, dryRun: opts.dryRun }),
  ];

  // 仅当至少有一个引擎真实提交成功且非 dry-run 时，按实际提交成功条数更新已提交账本
  const maxSubmitted = Math.max(0, ...results.map((r) => (r.status === 'submitted' ? r.submittedCount || 0 : 0)));
  if (!opts.dryRun && maxSubmitted > 0) {
    const ledger = loadPreviousLedger();
    for (const item of urlItems.slice(0, maxSubmitted)) {
      ledger[item.route] = item.contentHash;
    }
    fs.mkdirSync(path.dirname(LEDGER_PATH), { recursive: true });
    fs.writeFileSync(LEDGER_PATH, `${JSON.stringify(ledger, null, 2)}\n`, 'utf8');
  }

  const report = {
    generatedAt: new Date().toISOString(),
    dryRun: opts.dryRun,
    selectionMode: mode,
    siteUrlConfigured: siteUrlValid,
    siteUrl: siteUrlValid ? rawSiteUrl : null,
    eligiblePublishedCount: urlItems.length,
    routes: urlItems.map((u) => u.route),
    engines: results,
  };

  fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
  fs.writeFileSync(REPORT_PATH, `${JSON.stringify(report, null, 2)}\n`, 'utf8');

  console.log(`[content:submit] 筛选模式: ${mode}, 符合条件的已发布变更 URL 数: ${urlItems.length}`);
  for (const r of results) {
    if (r.missingConfig) {
      console.log(`  - [${r.engine}] 跳过，缺少配置: ${r.missingConfig.join(', ')}`);
    } else {
      console.log(`  - [${r.engine}] 状态: ${r.status}${r.httpStatus ? ` (HTTP ${r.httpStatus})` : ''}`);
    }
  }
  console.log(`[content:submit] 报告已写入: ${REPORT_PATH}`);
}

main().catch((err) => {
  console.error('[content:submit] 执行异常:', err);
  process.exitCode = 1;
});
