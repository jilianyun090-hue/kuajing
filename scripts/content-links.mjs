import fs from 'node:fs';
import path from 'node:path';
import { safeFetch } from './lib/safe-fetch.mjs';
import { loadArticlesFromDirs, loadKeywordMap } from './lib/validator.mjs';

const ROOT = process.cwd();
const ARTICLES_DIR = path.join(ROOT, 'content', 'articles');
const REVIEW_QUEUE_DIR = path.join(ROOT, 'content', 'review-queue');
const OUT_DIR = path.join(ROOT, 'out');
const PUBLIC_DIR = path.join(ROOT, 'public');
const REPORT_PATH = path.join(ROOT, 'reports', 'links-report.json');

const STATIC_KNOWN_ROUTES = new Set([
  '/',
  '/about/',
  '/tools/',
  '/search/',
  '/topics/',
  '/privacy/',
  '/disclaimer/',
  '/ecommerce/',
  '/network/',
  '/social/',
  '/ai/',
  '/resources/',
  '/accounts/',
  '/developer/',
]);

function normalizeInternalRoute(rawHref) {
  if (!rawHref) return null;
  const trimmed = rawHref.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return null;
  const noHash = trimmed.split('#')[0];
  const noQuery = noHash.split('?')[0];
  if (!noQuery) return '/';
  // 静态文件扩展名（如 .png, .svg, .txt, .xml, .css, .js）不强制追加尾斜杠
  if (/\.[a-z0-9]{1,8}$/i.test(noQuery)) {
    return noQuery;
  }
  return noQuery.endsWith('/') ? noQuery : `${noQuery}/`;
}

function walkHtmlFiles(dir, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkHtmlFiles(full, results);
    } else if (entry.isFile() && entry.name.endsWith('.html')) {
      results.push(full);
    }
  }
  return results;
}

function stripFencedCode(mdx) {
  return String(mdx || '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`[^`\n]*`/g, '')
    .replace(/<(DirectAnswer|Prerequisites|ParameterTable|FaqBlock|SourceList|Callout)\b[\s\S]*?\/>/g, '');
}

function extractMdxLinksAndMedia(article) {
  const clean = stripFencedCode(article.content);
  const internalLinks = [];
  const externalLinks = [];
  const a11yIssues = [];

  // Markdown links & images: [text](url) or ![alt](url)
  const mdLinkRe = /(!?)\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g;
  let m;
  while ((m = mdLinkRe.exec(clean)) !== null) {
    const isImage = m[1] === '!';
    const label = m[2].trim();
    const target = m[3].trim();

    if (isImage) {
      if (!label) {
        a11yIssues.push({
          file: article.filePath,
          type: 'img_missing_alt',
          message: `Markdown 图片缺少 alt 文本: ${target}`,
        });
      }
      if (target.startsWith('/') && !target.startsWith('//')) {
        internalLinks.push({ source: article.filePath, target, kind: 'image' });
      }
    } else if (target.startsWith('/') && !target.startsWith('//')) {
      internalLinks.push({ source: article.filePath, target, kind: 'link' });
    } else if (/^https?:\/\//i.test(target)) {
      externalLinks.push({ source: article.filePath, url: target });
    }
  }

  // HTML <img> inside MDX
  const imgTagRe = /<img\b([^>]*)>/gi;
  while ((m = imgTagRe.exec(clean)) !== null) {
    const attrs = m[1];
    const altMatch = /\balt\s*=\s*(['"])(.*?)\1/i.exec(attrs);
    const srcMatch = /\bsrc\s*=\s*(['"])(.*?)\1/i.exec(attrs);
    if (!altMatch || !altMatch[2].trim()) {
      a11yIssues.push({
        file: article.filePath,
        type: 'img_missing_alt',
        message: `<img> 标签缺少非空 alt 属性: ${srcMatch ? srcMatch[2] : '(unknown src)'}`,
      });
    }
    if (srcMatch && srcMatch[2].startsWith('/')) {
      internalLinks.push({ source: article.filePath, target: srcMatch[2], kind: 'image' });
    }
  }

  // Inline <svg> inside MDX
  const svgTagRe = /<svg\b([^>]*)>([\s\S]*?)<\/svg>/gi;
  while ((m = svgTagRe.exec(clean)) !== null) {
    const attrs = m[1];
    const inner = m[2];
    const hasA11y =
      /\baria-label\s*=\s*(['"])[^'"]+\1/i.test(attrs) ||
      /\baria-labelledby\s*=\s*(['"])[^'"]+\1/i.test(attrs) ||
      /\baria-hidden\s*=\s*(['"])true\1/i.test(attrs) ||
      /<title\b[^>]*>[\s\S]*?<\/title>/i.test(inner);
    if (!hasA11y) {
      a11yIssues.push({
        file: article.filePath,
        type: 'svg_missing_a11y',
        message: '<svg> 缺少 aria-label、aria-labelledby、<title> 或 aria-hidden="true"',
      });
    }
  }

  // Source URLs from frontmatter
  for (const src of article.frontmatter?.sources || []) {
    if (src?.url && /^https?:\/\//i.test(src.url)) {
      externalLinks.push({ source: article.filePath, url: src.url });
    }
  }

  return { internalLinks, externalLinks, a11yIssues };
}

function checkOutFileExists(outDir, normalizedRoute) {
  const rel = normalizedRoute.replace(/^\/+/, '');
  if (!rel) {
    return fs.existsSync(path.join(outDir, 'index.html'));
  }
  const direct = path.join(outDir, rel);
  if (fs.existsSync(direct) && fs.statSync(direct).isFile()) return true;
  if (fs.existsSync(path.join(direct, 'index.html'))) return true;
  const trimmed = rel.replace(/\/+$/, '');
  if (fs.existsSync(path.join(outDir, `${trimmed}.html`))) return true;
  return false;
}

function extractOutHtmlChecks(outDir) {
  const htmlFiles = walkHtmlFiles(outDir);
  const internalLinks = [];
  const a11yIssues = [];

  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, 'utf8');

    const hrefRe = /\b(?:href|src)\s*=\s*(['"])(\/[^'"]*)\1/gi;
    let m;
    while ((m = hrefRe.exec(html)) !== null) {
      const target = m[2];
      if (target.startsWith('//') || target.startsWith('/_next/')) continue;
      internalLinks.push({ source: file, target, kind: 'html_attr' });
    }

    const imgRe = /<img\b([^>]*)>/gi;
    while ((m = imgRe.exec(html)) !== null) {
      const attrs = m[1];
      const altMatch = /\balt\s*=\s*(['"])(.*?)\1/i.exec(attrs);
      if (!altMatch || !altMatch[2].trim()) {
        const srcMatch = /\bsrc\s*=\s*(['"])(.*?)\1/i.exec(attrs);
        a11yIssues.push({
          file,
          type: 'html_img_missing_alt',
          message: `静态 HTML <img> 缺少非空 alt: ${srcMatch ? srcMatch[2] : '(unknown)'}`,
        });
      }
    }

    const svgRe = /<svg\b([^>]*)>([\s\S]*?)<\/svg>/gi;
    while ((m = svgRe.exec(html)) !== null) {
      const attrs = m[1];
      const inner = m[2];
      const hasA11y =
        /\baria-label\s*=\s*(['"])[^'"]+\1/i.test(attrs) ||
        /\baria-labelledby\s*=\s*(['"])[^'"]+\1/i.test(attrs) ||
        /\baria-hidden\s*=\s*(['"])true\1/i.test(attrs) ||
        /<title\b[^>]*>[\s\S]*?<\/title>/i.test(inner);
      if (!hasA11y) {
        a11yIssues.push({
          file,
          type: 'html_svg_missing_a11y',
          message: '静态 HTML <svg> 缺少 aria-label / aria-hidden="true" / <title>',
        });
      }
    }
  }

  return { htmlFilesCount: htmlFiles.length, internalLinks, a11yIssues };
}

async function probeExternalUrl(url) {
  try {
    let res = await safeFetch(url, {
      method: 'HEAD',
      timeoutMs: 10000,
      maxRedirects: 3,
      maxRetries: 1,
      minDomainIntervalMs: 1000,
    });
    if (res.status === 405 || res.status === 403 || res.status === 501) {
      res = await safeFetch(url, {
        method: 'GET',
        timeoutMs: 10000,
        maxBytes: 256 * 1024,
        maxRedirects: 3,
        maxRetries: 1,
        minDomainIntervalMs: 1000,
      });
    }
    return {
      url,
      ok: res.status >= 200 && res.status < 400,
      status: res.status,
      finalUrl: res.url,
    };
  } catch (err) {
    return {
      url,
      ok: false,
      status: null,
      error: err.message,
      code: err.code || 'FETCH_FAILED',
    };
  }
}

async function main() {
  const args = process.argv.slice(2);
  const checkExternal = args.includes('--check-external');

  const articles = loadArticlesFromDirs([ARTICLES_DIR, REVIEW_QUEUE_DIR]);
  const keywordMap = loadKeywordMap(ROOT);

  // 构建已知有效站内路由集合
  const validRoutes = new Set(STATIC_KNOWN_ROUTES);
  if (keywordMap?.topics) {
    for (const t of keywordMap.topics) {
      if (t.url) validRoutes.add(normalizeInternalRoute(t.url));
    }
  }

  const publishedSlugs = new Set();
  const draftRoutes = new Set();
  for (const art of articles) {
    const fm = art.frontmatter || {};
    if (fm.category && fm.slug) {
      const route = normalizeInternalRoute(`/${fm.category}/${fm.slug}/`);
      if (fm.reviewStatus === 'published') {
        validRoutes.add(route);
        publishedSlugs.add(fm.slug);
      } else {
        draftRoutes.add(route);
      }
    }
  }

  const collectedInternal = [];
  const collectedExternal = [];
  const a11yIssues = [];
  const brokenLinks = [];

  for (const art of articles) {
    const extracted = extractMdxLinksAndMedia(art);
    collectedInternal.push(...extracted.internalLinks);
    collectedExternal.push(...extracted.externalLinks);
    a11yIssues.push(...extracted.a11yIssues);

    // 检查 relatedSlugs 是否全部指向真实已发布文章
    for (const relSlug of art.frontmatter?.relatedSlugs || []) {
      if (!publishedSlugs.has(relSlug)) {
        brokenLinks.push({
          source: art.filePath,
          target: relSlug,
          type: 'broken_related_slug',
          message: `relatedSlugs 引用了未发布或不存在的 slug: ${relSlug}`,
        });
      }
    }
  }

  const outExists = fs.existsSync(OUT_DIR);
  let outHtmlFilesCount = 0;
  if (outExists) {
    const outScan = extractOutHtmlChecks(OUT_DIR);
    outHtmlFilesCount = outScan.htmlFilesCount;
    collectedInternal.push(...outScan.internalLinks);
    a11yIssues.push(...outScan.a11yIssues);
  }

  // 校验所有内部链接可达性
  for (const link of collectedInternal) {
    const route = normalizeInternalRoute(link.target);
    if (!route) continue;

    if (link.kind === 'image' || /\.[a-z0-9]{1,8}$/i.test(route)) {
      const rel = route.replace(/^\/+/, '');
      const inPublic = fs.existsSync(path.join(PUBLIC_DIR, rel));
      const inOut = outExists && fs.existsSync(path.join(OUT_DIR, rel));
      if (!inPublic && !inOut) {
        brokenLinks.push({
          source: link.source,
          target: link.target,
          type: 'missing_static_asset',
          message: `静态资源缺失: ${link.target}`,
        });
      }
      continue;
    }

    if (outExists) {
      if (!checkOutFileExists(OUT_DIR, route)) {
        brokenLinks.push({
          source: link.source,
          target: link.target,
          type: 'broken_out_route',
          message: `out/ 静态构建中目标路由不存在 (404): ${route}`,
        });
      }
    } else if (!validRoutes.has(route)) {
      const hint = draftRoutes.has(route) ? '（目标文章尚处于草稿/待审状态，未发布）' : '';
      brokenLinks.push({
        source: link.source,
        target: link.target,
        type: 'broken_internal_route',
        message: `站内链接指向未定义或未发布路由: ${route}${hint}`,
      });
    }
  }

  // 外链探测（可选 --check-external）
  const uniqueExternalUrls = Array.from(new Set(collectedExternal.map((e) => e.url)));
  const externalResults = [];
  if (checkExternal && uniqueExternalUrls.length > 0) {
    for (const url of uniqueExternalUrls) {
      const result = await probeExternalUrl(url);
      externalResults.push(result);
    }
  }
  const brokenExternal = externalResults.filter((r) => !r.ok);

  const report = {
    generatedAt: new Date().toISOString(),
    outDirChecked: outExists,
    outHtmlFilesCount,
    articlesScanned: articles.length,
    internalLinksChecked: collectedInternal.length,
    externalLinksDiscovered: uniqueExternalUrls.length,
    externalLinksProbed: externalResults.length,
    brokenLinksCount: brokenLinks.length,
    brokenExternalCount: brokenExternal.length,
    a11yIssuesCount: a11yIssues.length,
    brokenLinks,
    a11yIssues,
    externalResults,
  };

  fs.mkdirSync(path.dirname(REPORT_PATH), { recursive: true });
  fs.writeFileSync(REPORT_PATH, `${JSON.stringify(report, null, 2)}\n`, 'utf8');

  console.log(
    `[content:links] 扫描文章: ${articles.length}, out/ HTML: ${outHtmlFilesCount}, 站内链接: ${collectedInternal.length}, 断链: ${brokenLinks.length}, a11y问题: ${a11yIssues.length}`
  );
  if (checkExternal) {
    console.log(`[content:links] 外链探测: ${externalResults.length}, 不可达: ${brokenExternal.length}`);
  }

  if (brokenLinks.length > 0 || a11yIssues.length > 0 || brokenExternal.length > 0) {
    for (const b of brokenLinks) console.error(`  - [断链] ${b.source}: ${b.message}`);
    for (const a of a11yIssues) console.error(`  - [A11y] ${a.file}: ${a.message}`);
    for (const e of brokenExternal) console.error(`  - [外链异常] ${e.url}: ${e.status ?? e.error}`);
    console.error(`报告已写入: ${REPORT_PATH}`);
    process.exitCode = 1;
    return;
  }

  console.log(`[content:links] 检查通过，报告已写入: ${REPORT_PATH}`);
}

main().catch((err) => {
  console.error('[content:links] 执行异常:', err);
  process.exitCode = 1;
});
