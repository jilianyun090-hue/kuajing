import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

export const DEFAULT_LEGACY_SITE_PATHS = [
  '/Users/macbook/Desktop/clash-jichang.org',
  '/Users/macbook/Desktop/daoyiblog.com',
  '/Users/macbook/Desktop/jichangtui。mom',
  '/Users/macbook/Desktop/jichangtu。blog',
];

export const SIMILARITY_WARN_THRESHOLD = 0.45;
export const SIMILARITY_CONFLICT_THRESHOLD = 0.65;

/**
 * 标题归一化：转小写、去除标点/空白、提取核心词字符序列
 */
export function normalizeTitle(title) {
  return String(title || '')
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}]+/gu, '')
    .trim();
}

/**
 * 剥离 Markdown / MDX 标签提取纯正文文本用于相似度比对
 */
export function extractBodyTextForDedupe(rawContent) {
  return String(rawContent || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*`~_\-|]+/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * 构建 3-gram / shingle 集合（中文连续 3 字 + 英文按词/3-char shingle）
 */
export function buildShingles(text, k = 3) {
  const clean = extractBodyTextForDedupe(text).replace(/\s+/g, '');
  const shingles = new Set();
  if (!clean) return shingles;
  if (clean.length <= k) {
    shingles.add(clean);
    return shingles;
  }
  for (let i = 0; i <= clean.length - k; i++) {
    shingles.add(clean.slice(i, i + k));
  }
  return shingles;
}

export function jaccardSimilarity(setA, setB) {
  if (!setA || !setB || setA.size === 0 || setB.size === 0) return 0;
  let small = setA;
  let large = setB;
  if (setA.size > setB.size) {
    small = setB;
    large = setA;
  }
  let intersection = 0;
  for (const item of small) {
    if (large.has(item)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function walkFiles(dir, extensions, results = []) {
  const SKIP_DIRS = new Set(['node_modules', '.next', '.nuxt', '.svelte-kit', 'dist', 'build', '_site', 'out', '.git']);
  let entries;
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return results;
  }
  for (const entry of entries) {
    if (entry.name.startsWith('.') && entry.name !== '.content') continue;
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walkFiles(path.join(dir, entry.name), extensions, results);
    } else if (entry.isFile() && extensions.some((ext) => entry.name.endsWith(ext))) {
      results.push(path.join(dir, entry.name));
    }
  }
  return results;
}

function extractEntriesFromTsOrJs(filePath, sourceName) {
  let raw;
  try {
    raw = fs.readFileSync(filePath, 'utf8');
  } catch {
    return [];
  }

  // 仅针对包含文章或条目结构的 TS/JS 数据文件进行提取
  if (!/(?:title|heading|paragraphs|sections|directAnswer)\s*:/i.test(raw)) {
    return [];
  }

  const titles = [];
  const titleRegex = /\btitle\s*:\s*(['"`])((?:\\.|(?!\1)[\s\S]){4,160}?)\1/g;
  let match;
  while ((match = titleRegex.exec(raw)) !== null) {
    titles.push(match[2].trim());
  }

  if (titles.length === 0) return [];

  // 提取其中的长字符串文本块作为正文对照样本
  const bodyChunks = [];
  const strRegex = /(['"`])((?:\\.|(?!\1)[\s\S]){20,}?)\1/g;
  let strMatch;
  while ((strMatch = strRegex.exec(raw)) !== null) {
    bodyChunks.push(strMatch[2]);
  }

  const combinedBody = bodyChunks.join('\n');
  // 如果文件里定义了多个文章，则把整文件正文按每篇标题注册（或按 title 分片近似）
  if (titles.length === 1) {
    return [
      {
        source: sourceName,
        filePath,
        title: titles[0],
        normalizedTitle: normalizeTitle(titles[0]),
        shingles: buildShingles(`${titles[0]} ${combinedBody}`),
      },
    ];
  }

  // 多篇文章在同一文件内时，按 title 在源码中的切片区间做近似正文归属
  const entries = [];
  const indices = [];
  const locateRegex = /\btitle\s*:\s*(['"`])((?:\\.|(?!\1)[\s\S]){4,160}?)\1/g;
  let loc;
  while ((loc = locateRegex.exec(raw)) !== null) {
    indices.push({ title: loc[2].trim(), index: loc.index });
  }

  for (let i = 0; i < indices.length; i++) {
    const start = indices[i].index;
    const end = i + 1 < indices.length ? indices[i + 1].index : raw.length;
    const slice = raw.slice(start, end);
    const sliceChunks = [];
    let sMatch;
    const localStrRegex = /(['"`])((?:\\.|(?!\1)[\s\S]){15,}?)\1/g;
    while ((sMatch = localStrRegex.exec(slice)) !== null) {
      sliceChunks.push(sMatch[2]);
    }
    const text = sliceChunks.join(' ');
    entries.push({
      source: sourceName,
      filePath,
      title: indices[i].title,
      normalizedTitle: normalizeTitle(indices[i].title),
      shingles: buildShingles(`${indices[i].title} ${text}`),
    });
  }
  return entries;
}

/**
 * 扫描四套旧站源码，若缺失或不可读则在 limitations 中如实记录
 */
export function loadLegacyCorpus(legacyPaths = DEFAULT_LEGACY_SITE_PATHS) {
  const items = [];
  const limitations = [];
  const siteStats = [];

  for (const siteDir of legacyPaths) {
    const siteName = path.basename(siteDir);
    if (!fs.existsSync(siteDir)) {
      limitations.push(`旧站源码缺失 (${siteDir})，已跳过对应旧站查重`);
      siteStats.push({ site: siteName, path: siteDir, status: 'missing', articlesIndexed: 0 });
      continue;
    }

    try {
      fs.accessSync(siteDir, fs.constants.R_OK);
    } catch {
      limitations.push(`旧站源码不可读 (${siteDir})，已跳过对应旧站查重`);
      siteStats.push({ site: siteName, path: siteDir, status: 'unreadable', articlesIndexed: 0 });
      continue;
    }

    const candidateDirs = [
      path.join(siteDir, 'content'),
      path.join(siteDir, 'src'),
    ].filter((d) => fs.existsSync(d));

    const scanRoots = candidateDirs.length > 0 ? candidateDirs : [siteDir];
    let siteCount = 0;

    for (const root of scanRoots) {
      const mdFiles = walkFiles(root, ['.md', '.mdx']);
      for (const file of mdFiles) {
        try {
          const raw = fs.readFileSync(file, 'utf8');
          const parsed = matter(raw);
          const title =
            (typeof parsed.data?.title === 'string' && parsed.data.title.trim()) ||
            path.basename(file, path.extname(file));
          const body = parsed.content || '';
          if (body.trim().length < 50 && !parsed.data?.title) continue;
          items.push({
            source: `legacy:${siteName}`,
            filePath: file,
            title,
            normalizedTitle: normalizeTitle(title),
            shingles: buildShingles(`${title} ${body}`),
          });
          siteCount += 1;
        } catch {
          // skip unreadable single file
        }
      }

      const dataFiles = walkFiles(root, ['.ts', '.js', '.json']);
      for (const file of dataFiles) {
        if (file.endsWith('.json')) {
          try {
            const rawJson = JSON.parse(fs.readFileSync(file, 'utf8'));
            const arr = Array.isArray(rawJson) ? rawJson : Array.isArray(rawJson?.articles) ? rawJson.articles : [];
            for (const entry of arr) {
              if (entry && typeof entry.title === 'string') {
                const body = [entry.description, entry.directAnswer, entry.summary, entry.content, entry.body]
                  .filter(Boolean)
                  .join(' ');
                if (body.length < 30 && !entry.title) continue;
                items.push({
                  source: `legacy:${siteName}`,
                  filePath: file,
                  title: entry.title,
                  normalizedTitle: normalizeTitle(entry.title),
                  shingles: buildShingles(`${entry.title} ${body}`),
                });
                siteCount += 1;
              }
            }
          } catch {
            // ignore non-article JSON
          }
        } else {
          const extracted = extractEntriesFromTsOrJs(file, `legacy:${siteName}`);
          items.push(...extracted);
          siteCount += extracted.length;
        }
      }
    }

    if (siteCount === 0) {
      limitations.push(`旧站 (${siteDir}) 未提取到有效文章内容，查重覆盖受限`);
    }
    siteStats.push({
      site: siteName,
      path: siteDir,
      status: siteCount > 0 ? 'indexed' : 'empty',
      articlesIndexed: siteCount,
    });
  }

  return { items, limitations, siteStats };
}

/**
 * 加载当前站内文章供查重
 */
export function loadInternalCorpus(articles) {
  return articles.map((art) => ({
    source: 'internal',
    id: art.frontmatter?.id || '',
    slug: art.frontmatter?.slug || '',
    filePath: art.filePath,
    title: art.frontmatter?.title || '',
    normalizedTitle: normalizeTitle(art.frontmatter?.title || ''),
    shingles: buildShingles(`${art.frontmatter?.title || ''} ${art.frontmatter?.directAnswer || ''} ${art.content || ''}`),
  }));
}

/**
 * 对站内文章两两之间及站内文章与四套旧站之间执行查重
 */
export function runDedupeAudit(articles, options = {}) {
  const legacyPaths = options.legacyPaths || DEFAULT_LEGACY_SITE_PATHS;
  const internalItems = loadInternalCorpus(articles);
  const legacyCorpus = loadLegacyCorpus(legacyPaths);

  const conflicts = [];
  const warnings = [];

  // 1. 内部两两对比
  for (let i = 0; i < internalItems.length; i++) {
    for (let j = i + 1; j < internalItems.length; j++) {
      const a = internalItems[i];
      const b = internalItems[j];

      if (a.normalizedTitle && a.normalizedTitle === b.normalizedTitle) {
        conflicts.push({
          type: 'title_duplicate_internal',
          similarity: 1,
          a: { filePath: a.filePath, title: a.title, id: a.id },
          b: { filePath: b.filePath, title: b.title, id: b.id },
          message: `站内标题归一化冲突: 「${a.title}」与「${b.title}」`,
        });
        continue;
      }

      const sim = jaccardSimilarity(a.shingles, b.shingles);
      if (sim >= SIMILARITY_CONFLICT_THRESHOLD) {
        conflicts.push({
          type: 'body_duplicate_internal',
          similarity: Number(sim.toFixed(4)),
          a: { filePath: a.filePath, title: a.title, id: a.id },
          b: { filePath: b.filePath, title: b.title, id: b.id },
          message: `站内正文相似度过高 (${(sim * 100).toFixed(1)}% >= 65%): 「${a.title}」vs「${b.title}」`,
        });
      } else if (sim >= SIMILARITY_WARN_THRESHOLD) {
        warnings.push({
          type: 'body_similar_internal',
          similarity: Number(sim.toFixed(4)),
          a: { filePath: a.filePath, title: a.title, id: a.id },
          b: { filePath: b.filePath, title: b.title, id: b.id },
          message: `站内正文近似预警 (${(sim * 100).toFixed(1)}% >= 45%): 「${a.title}」vs「${b.title}」`,
        });
      }
    }
  }

  // 2. 站内与旧站对比
  for (const a of internalItems) {
    for (const legacy of legacyCorpus.items) {
      if (a.normalizedTitle && a.normalizedTitle === legacy.normalizedTitle) {
        conflicts.push({
          type: 'title_duplicate_legacy',
          similarity: 1,
          a: { filePath: a.filePath, title: a.title, id: a.id },
          b: { source: legacy.source, filePath: legacy.filePath, title: legacy.title },
          message: `与旧站 (${legacy.source}) 标题归一化冲突: 「${a.title}」vs「${legacy.title}」`,
        });
        continue;
      }

      const sim = jaccardSimilarity(a.shingles, legacy.shingles);
      if (sim >= SIMILARITY_CONFLICT_THRESHOLD) {
        conflicts.push({
          type: 'body_duplicate_legacy',
          similarity: Number(sim.toFixed(4)),
          a: { filePath: a.filePath, title: a.title, id: a.id },
          b: { source: legacy.source, filePath: legacy.filePath, title: legacy.title },
          message: `与旧站 (${legacy.source}) 正文相似度冲突 (${(sim * 100).toFixed(1)}% >= 65%): 「${a.title}」vs「${legacy.title}」`,
        });
      } else if (sim >= SIMILARITY_WARN_THRESHOLD) {
        warnings.push({
          type: 'body_similar_legacy',
          similarity: Number(sim.toFixed(4)),
          a: { filePath: a.filePath, title: a.title, id: a.id },
          b: { source: legacy.source, filePath: legacy.filePath, title: legacy.title },
          message: `与旧站 (${legacy.source}) 正文近似预警 (${(sim * 100).toFixed(1)}% >= 45%): 「${a.title}」vs「${legacy.title}」`,
        });
      }
    }
  }

  return {
    internalIndexed: internalItems.length,
    legacyStats: legacyCorpus.siteStats,
    legacyIndexedTotal: legacyCorpus.items.length,
    limitations: legacyCorpus.limitations,
    conflicts,
    warnings,
  };
}

/**
 * 针对单篇待入库候选文章执行查重
 */
export function checkCandidateDuplicate(candidate, corpusItems) {
  const normTitle = normalizeTitle(candidate.title);
  const shingles = buildShingles(`${candidate.title} ${candidate.directAnswer || ''} ${candidate.content || ''}`);
  const conflicts = [];
  const warnings = [];

  for (const item of corpusItems) {
    if (candidate.slug && item.slug && candidate.slug === item.slug) continue;

    if (normTitle && normTitle === item.normalizedTitle) {
      conflicts.push({
        type: 'title_duplicate',
        similarity: 1,
        target: { source: item.source, filePath: item.filePath, title: item.title },
        message: `标题与已有内容 (${item.source}) 重复: 「${item.title}」`,
      });
      continue;
    }

    const sim = jaccardSimilarity(shingles, item.shingles);
    if (sim >= SIMILARITY_CONFLICT_THRESHOLD) {
      conflicts.push({
        type: 'body_duplicate',
        similarity: Number(sim.toFixed(4)),
        target: { source: item.source, filePath: item.filePath, title: item.title },
        message: `正文与 (${item.source}) 「${item.title}」相似度过高 (${(sim * 100).toFixed(1)}%)`,
      });
    } else if (sim >= SIMILARITY_WARN_THRESHOLD) {
      warnings.push({
        type: 'body_similar',
        similarity: Number(sim.toFixed(4)),
        target: { source: item.source, filePath: item.filePath, title: item.title },
        message: `正文与 (${item.source}) 「${item.title}」相似度偏高 (${(sim * 100).toFixed(1)}%)`,
      });
    }
  }

  return { conflicts, warnings };
}
