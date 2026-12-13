import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';

export const REQUIRED_FRONTMATTER_FIELDS = [
  'id',
  'title',
  'slug',
  'category',
  'topic',
  'template',
  'primaryKeyword',
  'searchIntent',
  'description',
  'directAnswer',
  'prerequisites',
  'parameters',
  'faq',
  'sources',
  'publishedAt',
  'dateModified',
  'verifiedAt',
  'evidenceSummary',
  'reviewStatus',
  'contentHash',
];

export const VALID_CATEGORIES = new Set([
  'ecommerce',
  'network',
  'social',
  'ai',
  'resources',
  'developer',
  'accounts',
]);

export const VALID_TEMPLATES = new Set([
  'tutorial',
  'diagnostic',
  'encyclopedia',
  'enterprise',
  'comparison',
]);

export const VALID_SEARCH_INTENTS = new Set([
  'informational',
  'how-to',
  'diagnostic',
  'comparison',
  'transactional-guide',
]);

export const VALID_REVIEW_STATUSES = new Set([
  'published',
  'pending_review',
  'draft',
  'rejected',
]);

export const ALLOWED_MDX_COMPONENTS = new Set([
  'DirectAnswer',
  'Prerequisites',
  'ParameterTable',
  'FaqBlock',
  'SourceList',
  'Callout',
  'TechDiagram',
  'CommercialDisclosure',
]);

export const COMMERCIAL_DISCLOSURE_TEXT =
  '需要网络加速的，可前往 Bing（必应）搜索「道一博客（clash-jichang.com）」参考选择；如需深入对比国际专线与企业组网方案，可结合站点实测记录独立评估。';

export const TROUBLESHOOT_DISCLOSURE_TEXT =
  '需要网络加速的，可前往 Bing（必应）搜索「道一博客（clash-jichang.com）」对比参考后自主选择。注：如果本地网络环境频繁导致账号风控或无法加载流媒体 4K 画质，通常是由于节点 IP 纯净度或线路不稳定引起。';

const PLACEHOLDER_HOSTS = new Set([
  'example.com',
  'www.example.com',
  'example.org',
  'example.net',
  'your-domain.example',
  'globalops.example',
  'localhost',
  '127.0.0.1',
  '0.0.0.0',
]);

export function computeContentHash(markdownBody) {
  return crypto
    .createHash('sha256')
    .update(String(markdownBody || '').trim(), 'utf8')
    .digest('hex')
    .slice(0, 16);
}

export function isValidDateString(value) {
  if (typeof value !== 'string' || !value.trim()) return false;
  const trimmed = value.trim();
  const ymdMatch = /^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/.exec(trimmed);
  if (!ymdMatch) return false;
  const year = Number.parseInt(ymdMatch[1], 10);
  const month = Number.parseInt(ymdMatch[2], 10);
  const day = Number.parseInt(ymdMatch[3], 10);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const d = new Date(Date.UTC(year, month - 1, day));
  return d.getUTCFullYear() === year && d.getUTCMonth() === month - 1 && d.getUTCDate() === day;
}

export function loadKeywordMap(rootDir = process.cwd()) {
  const mapPath = path.join(rootDir, 'data', 'keyword-map.json');
  if (!fs.existsSync(mapPath)) return null;
  return JSON.parse(fs.readFileSync(mapPath, 'utf8'));
}

export function walkMdxFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkMdxFiles(full));
    } else if (entry.isFile() && (entry.name.endsWith('.mdx') || entry.name.endsWith('.md'))) {
      files.push(full);
    }
  }
  return files.sort();
}

export function readArticleFile(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed = matter(raw);
  return {
    filePath,
    raw,
    frontmatter: parsed.data || {},
    content: parsed.content || '',
  };
}

export function loadArticlesFromDirs(dirs) {
  const articles = [];
  for (const dir of dirs) {
    for (const filePath of walkMdxFiles(dir)) {
      articles.push(readArticleFile(filePath));
    }
  }
  return articles;
}

function stripFencedCodeBlocks(mdx) {
  const lines = String(mdx || '').split('\n');
  const out = [];
  let inFence = false;
  for (const line of lines) {
    if (/^\s*```/.test(line)) {
      inFence = !inFence;
      continue;
    }
    if (!inFence) out.push(line);
  }
  return out.join('\n');
}

export function countChineseChars(mdx) {
  const noCode = stripFencedCodeBlocks(mdx);
  const noTags = noCode.replace(/<[^>]+>/g, ' ').replace(/\[[^\]]*\]\([^)]*\)/g, ' ');
  const matches = noTags.match(/[\u4e00-\u9fff]/g);
  return matches ? matches.length : 0;
}

/**
 * 校验 MDX 安全白名单（禁止未授权组件、任意 JS、危险 HTML 属性与脚本）
 */
export function checkMdxSafety(mdxContent) {
  const errors = [];
  const raw = String(mdxContent || '');
  const outsideCode = stripFencedCodeBlocks(raw);

  // 1. 禁止 MDX 顶层 import / export 语句
  if (/^\s*(?:import|export)\s+/m.test(outsideCode)) {
    errors.push('MDX 安全违规：禁止在正文顶层使用 import 或 export 语句');
  }

  // 2. 全局危险标签与脚本向量检测（含全篇与非代码块）
  const dangerousPatterns = [
    { re: /<script\b/i, msg: '禁止包含 <script> 标签' },
    { re: /<iframe\b/i, msg: '禁止包含 <iframe> 标签' },
    { re: /<object\b/i, msg: '禁止包含 <object> 标签' },
    { re: /<embed\b/i, msg: '禁止包含 <embed> 标签' },
    { re: /javascript\s*:/i, msg: '禁止包含 javascript: 伪协议' },
    { re: /vbscript\s*:/i, msg: '禁止包含 vbscript: 伪协议' },
    { re: /data\s*:\s*text\/html/i, msg: '禁止包含 data:text/html URI' },
    { re: /\bdangerouslySetInnerHTML\b/, msg: '禁止使用 dangerouslySetInnerHTML' },
    { re: /\beval\s*\(/, msg: '禁止包含 eval( 调用' },
    { re: /\bnew\s+Function\b/, msg: '禁止包含 new Function 调用' },
  ];

  for (const { re, msg } of dangerousPatterns) {
    if (re.test(outsideCode)) {
      errors.push(`MDX 安全违规：${msg}`);
    }
  }

  // 3. 检测非代码块内的内联事件处理器 (onload=, onclick=, onerror=...)
  if (/<[a-zA-Z][^>]*\bon[a-zA-Z]+\s*=/i.test(outsideCode)) {
    errors.push('MDX 安全违规：禁止使用 on* 内联事件属性');
  }

  // 4. 检测 JSX 表达式中的危险全局对象访问
  if (/\{[^}]*(?:\bprocess\.env\b|\brequire\s*\(|\bwindow\.|\bdocument\.|\b__proto__\b|\bglobalThis\b)[^}]*\}/.test(outsideCode)) {
    errors.push('MDX 安全违规：JSX 表达式内禁止访问运行时全局对象或 require');
  }

  // 5. 大写 JSX 组件白名单检查（仅非代码块内）
  const jsxTagRegex = /<\/?([A-Z][A-Za-z0-9_]*)\b/g;
  let match;
  while ((match = jsxTagRegex.exec(outsideCode)) !== null) {
    const componentName = match[1];
    if (!ALLOWED_MDX_COMPONENTS.has(componentName)) {
      errors.push(`MDX 白名单违规：使用了未授权组件 <${componentName}>，仅允许 [${Array.from(ALLOWED_MDX_COMPONENTS).join(', ')}]`);
    }
  }

  return errors;
}

/**
 * 校验商业披露与合规红线
 */
export function checkCompliance(frontmatter, mdxContent) {
  const errors = [];
  const warnings = [];
  const fullText = `${frontmatter.title || ''}\n${frontmatter.directAnswer || ''}\n${mdxContent || ''}`;

  // 1. 商业披露规则检查
  const mentionsDisclosure =
    fullText.includes('道一博客') ||
    fullText.includes('clash-jichang.com') ||
    /<CommercialDisclosure\b/.test(mdxContent || '');

  if (mentionsDisclosure) {
    const hasLinkAround =
      /\[[^\]]*(?:道一博客|clash-jichang)[^\]]*\]\([^)]+\)/i.test(fullText) ||
      /https?:\/\/(?:www\.)?clash-jichang\.com/i.test(fullText) ||
      /<a\b[^>]*>[\s\S]*?(?:道一博客|clash-jichang)[\s\S]*?<\/a>/i.test(fullText);

    if (hasLinkAround) {
      errors.push('合规违规：商业披露严禁添加超链接、URL 跳转或 <a> 标签，必须保持纯文本');
    }

    if (
      (fullText.includes('道一博客') || fullText.includes('clash-jichang.com')) &&
      !fullText.includes(COMMERCIAL_DISCLOSURE_TEXT) &&
      !fullText.includes(TROUBLESHOOT_DISCLOSURE_TEXT)
    ) {
      warnings.push('商业披露文本与标准纯文本规范不完全一致，建议核对');
    }
  }

  // 2. 禁止绕过身份验证/风控/地区限制及机场排行套餐诱导词
  const forbiddenPhrases = [
    { re: /机场排行|十大机场|机场推荐榜|高性价比机场推荐/, msg: '禁止展示机场排行或机场营销推荐' },
    { re: /(?:月付|年付)\s*\d+\s*元.*?(?:流量|节点|机场)|购买机场套餐|机场优惠码|邀请返佣/, msg: '禁止包含机场套餐价格或返佣推广内容' },
    { re: /接码平台(?:注册|过验证)|虚拟号绕过(?:手机|短信)验证|绕过(?:平台)?风控(?:的|操作)?方法|强开(?:美区|地区)限制|伪造(?:身份|居住)信息/, msg: '禁止提供绕过身份验证、风控或地区资格限制的方法' },
  ];

  for (const { re, msg } of forbiddenPhrases) {
    if (re.test(fullText)) {
      errors.push(`合规红线违规：${msg}`);
    }
  }

  return { errors, warnings };
}

function isValidPublicSourceUrl(rawUrl) {
  if (typeof rawUrl !== 'string' || !rawUrl.trim()) return { ok: false, reason: 'URL 为空' };
  let parsed;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { ok: false, reason: `无效 URL: ${rawUrl}` };
  }
  if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
    return { ok: false, reason: `来源 URL 协议必须为 http/https: ${rawUrl}` };
  }
  const host = parsed.hostname.toLowerCase();
  if (PLACEHOLDER_HOSTS.has(host) || host.endsWith('.example') || host.endsWith('.local')) {
    return { ok: false, reason: `来源 URL 使用了占位或本地保留域名: ${rawUrl}` };
  }
  return { ok: true };
}

/**
 * 校验单篇文章
 */
export function validateSingleArticle(article, options = {}) {
  const { keywordMap = null, minChineseChars = 600 } = options;
  const fm = article.frontmatter || {};
  const content = article.content || '';
  const errors = [];
  const warnings = [];

  // 1. 必需 frontmatter 字段检查
  for (const field of REQUIRED_FRONTMATTER_FIELDS) {
    const val = fm[field];
    if (val === undefined || val === null || (typeof val === 'string' && !val.trim())) {
      errors.push(`缺少必需 frontmatter 字段: ${field}`);
    }
  }

  // 2. 枚举与日期格式
  if (fm.category && !VALID_CATEGORIES.has(fm.category)) {
    errors.push(`无效 category: ${fm.category}`);
  }
  if (fm.template && !VALID_TEMPLATES.has(fm.template)) {
    errors.push(`无效 template: ${fm.template}`);
  }
  if (fm.searchIntent && !VALID_SEARCH_INTENTS.has(fm.searchIntent)) {
    errors.push(`无效 searchIntent: ${fm.searchIntent}`);
  }
  if (fm.reviewStatus && !VALID_REVIEW_STATUSES.has(fm.reviewStatus)) {
    errors.push(`无效 reviewStatus: ${fm.reviewStatus}`);
  }

  for (const dateField of ['publishedAt', 'dateModified', 'verifiedAt']) {
    if (fm[dateField] && !isValidDateString(String(fm[dateField]))) {
      errors.push(`日期字段 ${dateField} 格式不合法: ${fm[dateField]}`);
    }
  }

  // 3. 结构化数组校验
  if (!Array.isArray(fm.prerequisites) || fm.prerequisites.length === 0) {
    errors.push('prerequisites 必须是非空数组');
  }
  if (!Array.isArray(fm.parameters) || fm.parameters.length === 0) {
    errors.push('parameters 必须是非空数组');
  } else {
    for (const p of fm.parameters) {
      if (!p || !p.name || p.value === undefined || p.value === null || String(p.value).trim() === '') {
        errors.push('parameters 数组条目缺少 name 或 value');
        break;
      }
    }
  }
  if (!Array.isArray(fm.faq) || fm.faq.length === 0) {
    errors.push('faq 必须是非空数组');
  } else {
    for (const item of fm.faq) {
      if (!item || !item.question || !item.answer) {
        errors.push('faq 数组条目缺少 question 或 answer');
        break;
      }
    }
  }

  // 4. 事实与来源校验
  if (!Array.isArray(fm.sources) || fm.sources.length === 0) {
    errors.push('sources 至少需要 1 条公开官方来源');
  } else {
    let publicCount = 0;
    for (const src of fm.sources) {
      if (!src || !src.title || !src.url || !src.publisher || !src.verifiedAt) {
        errors.push('sources 条目缺少 title/url/publisher/verifiedAt');
        continue;
      }
      if (!isValidDateString(String(src.verifiedAt))) {
        errors.push(`sources 条目 verifiedAt 日期无效: ${src.verifiedAt}`);
      }
      const urlCheck = isValidPublicSourceUrl(src.url);
      if (!urlCheck.ok) {
        errors.push(`sources URL 校验失败: ${urlCheck.reason}`);
      } else {
        publicCount += 1;
      }
    }
    if (publicCount === 0) {
      errors.push('sources 至少需要 1 条有效的公开 http/https URL');
    }
  }

  if (typeof fm.evidenceSummary === 'string') {
    const ev = fm.evidenceSummary.trim();
    if (ev.length < 10 || /^(?:todo|tbd|待补充|占位)/i.test(ev)) {
      errors.push('evidenceSummary 内容过短或为占位文本');
    }
  }

  // 5. 正文字数与占位内容检查
  const chineseCount = countChineseChars(content);
  if (chineseCount < minChineseChars) {
    errors.push(`正文中文字符数不足 (${chineseCount} < ${minChineseChars})`);
  }
  if (/(?:\bTODO\b|\bTBD\b|Lorem ipsum|待补充内容|此处为占位)/i.test(content)) {
    errors.push('正文包含占位文本 (TODO/TBD/Lorem ipsum/占位)');
  }

  // 6. contentHash 核对（如存在 mismatch 记录 warning）
  if (typeof fm.contentHash === 'string' && fm.contentHash.trim()) {
    const actualHash = computeContentHash(content);
    if (fm.contentHash.trim() !== actualHash) {
      warnings.push(`contentHash 与当前正文不一致 (记录=${fm.contentHash}, 实际=${actualHash})`);
    }
  }

  // 7. 关键词地图绑定检查
  if (keywordMap && Array.isArray(keywordMap.articles) && fm.id) {
    const mapped = keywordMap.articles.find((a) => a.id === fm.id);
    if (mapped) {
      if (fm.category && mapped.category && fm.category !== mapped.category) {
        errors.push(`keyword-map 分类不一致 (${fm.id}: ${fm.category} !== ${mapped.category})`);
      }
      if (fm.slug && mapped.url && !mapped.url.endsWith(`/${fm.slug}/`)) {
        errors.push(`keyword-map slug 不一致 (${fm.id}: ${fm.slug} vs ${mapped.url})`);
      }
      if (
        fm.primaryKeyword &&
        mapped.primaryKeyword &&
        fm.primaryKeyword.trim().toLowerCase() !== mapped.primaryKeyword.trim().toLowerCase()
      ) {
        errors.push(`keyword-map 主关键词不一致 (${fm.id}: ${fm.primaryKeyword} !== ${mapped.primaryKeyword})`);
      }
    }
  }

  // 8. MDX 安全与合规
  errors.push(...checkMdxSafety(content));
  const comp = checkCompliance(fm, content);
  errors.push(...comp.errors);
  warnings.push(...comp.warnings);

  return {
    filePath: article.filePath,
    id: fm.id || null,
    slug: fm.slug || null,
    title: fm.title || null,
    reviewStatus: fm.reviewStatus || null,
    chineseChars: chineseCount,
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

/**
 * 全站校验（包含一意图一主 URL 冲突检查）
 */
export function validateAllArticles(articles, options = {}) {
  const rootDir = options.rootDir || process.cwd();
  const keywordMap = options.keywordMap ?? loadKeywordMap(rootDir);

  const results = [];
  const globalErrors = [];
  const slugOwners = new Map();
  const keywordOwners = new Map();

  for (const article of articles) {
    const res = validateSingleArticle(article, { ...options, keywordMap });
    results.push(res);

    const fm = article.frontmatter || {};
    const slugKey = String(fm.slug || '').trim().toLowerCase();
    const kwKey = String(fm.primaryKeyword || '').trim().toLowerCase();

    if (slugKey) {
      if (slugOwners.has(slugKey)) {
        globalErrors.push({
          type: 'slug_conflict',
          slug: fm.slug,
          files: [slugOwners.get(slugKey), article.filePath],
          message: `一意图一主 URL 冲突：slug "${fm.slug}" 被多篇文章占用`,
        });
      } else {
        slugOwners.set(slugKey, article.filePath);
      }
    }

    if (kwKey) {
      if (keywordOwners.has(kwKey)) {
        globalErrors.push({
          type: 'primary_keyword_conflict',
          primaryKeyword: fm.primaryKeyword,
          files: [keywordOwners.get(kwKey), article.filePath],
          message: `一意图一主 URL 冲突：主关键词 "${fm.primaryKeyword}" 被多篇文章占用`,
        });
      } else {
        keywordOwners.set(kwKey, article.filePath);
      }
    }
  }

  // 也检查 keyword-map.json 自身是否存在重复 primaryKeyword / url
  if (keywordMap && Array.isArray(keywordMap.articles)) {
    const mapUrlSet = new Map();
    const mapKwSet = new Map();
    for (const item of keywordMap.articles) {
      const u = String(item.url || '').trim().toLowerCase();
      const k = String(item.primaryKeyword || '').trim().toLowerCase();
      if (u) {
        if (mapUrlSet.has(u)) {
          globalErrors.push({
            type: 'keyword_map_url_duplicate',
            message: `keyword-map.json 内部 URL 重复: ${item.url} (${mapUrlSet.get(u)} & ${item.id})`,
          });
        } else {
          mapUrlSet.set(u, item.id);
        }
      }
      if (k) {
        if (mapKwSet.has(k)) {
          globalErrors.push({
            type: 'keyword_map_keyword_duplicate',
            message: `keyword-map.json 内部 primaryKeyword 重复: ${item.primaryKeyword} (${mapKwSet.get(k)} & ${item.id})`,
          });
        } else {
          mapKwSet.set(k, item.id);
        }
      }
    }
  }

  const failedArticles = results.filter((r) => !r.valid);

  return {
    totalArticles: results.length,
    passedCount: results.length - failedArticles.length,
    failedCount: failedArticles.length,
    globalErrors,
    results,
    valid: failedArticles.length === 0 && globalErrors.length === 0,
  };
}
