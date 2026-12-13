import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import { extractSafePlainText, safeFetch } from './safe-fetch.mjs';
import {
  COMMERCIAL_DISCLOSURE_TEXT,
  computeContentHash,
  validateSingleArticle,
} from './validator.mjs';

export function loadOfficialFeeds(rootDir = process.cwd()) {
  const feedsPath = path.join(rootDir, 'data', 'official-feeds.json');
  if (!fs.existsSync(feedsPath)) return [];
  try {
    const parsed = JSON.parse(fs.readFileSync(feedsPath, 'utf8'));
    return Array.isArray(parsed?.feeds) ? parsed.feeds : [];
  } catch {
    return [];
  }
}

export function extractFeedEntriesFromXmlOrHtml(rawText, feed) {
  const entries = [];
  const raw = String(rawText || '');

  // 尝试 RSS <item> 或 Atom <entry>
  const itemRe = /<(?:item|entry)\b[^>]*>([\s\S]*?)<\/(?:item|entry)>/gi;
  let match;
  while ((match = itemRe.exec(raw)) !== null && entries.length < 5) {
    const block = match[1];
    const titleMatch = /<title[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/title>/i.exec(block);
    const linkHrefMatch = /<link\b[^>]*\bhref\s*=\s*(['"])(.*?)\1[^>]*\/?>/i.exec(block);
    const linkTagMatch = /<link[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/link>/i.exec(block);
    const dateMatch = /<(?:pubDate|updated|published)[^>]*>([\s\S]*?)<\/(?:pubDate|updated|published)>/i.exec(block);
    const summaryMatch = /<(?:description|summary|content)[^>]*>(?:<!\[CDATA\[)?([\s\S]*?)(?:\]\]>)?<\/(?:description|summary|content)>/i.exec(block);

    const title = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, '').trim() : '';
    const link = (linkHrefMatch?.[2] || linkTagMatch?.[1] || feed.url).trim();
    const publishedAt = dateMatch ? dateMatch[1].trim() : '';
    const summaryPlain = summaryMatch
      ? extractSafePlainText(summaryMatch[1], { sourceUrl: link, maxChars: 600, wrapIsolation: false })
      : '';

    if (title) {
      entries.push({
        feedId: feed.id,
        publisher: feed.publisher,
        title,
        url: link,
        publishedAt,
        summary: summaryPlain,
      });
    }
  }

  if (entries.length === 0) {
    const fallbackText = extractSafePlainText(raw, {
      sourceUrl: feed.url,
      maxChars: 1200,
      wrapIsolation: false,
    });
    if (fallbackText) {
      entries.push({
        feedId: feed.id,
        publisher: feed.publisher,
        title: feed.title,
        url: feed.url,
        publishedAt: new Date().toISOString().slice(0, 10),
        summary: fallbackText,
      });
    }
  }

  return entries;
}

/**
 * 抓取单个官方源并做 Prompt Injection 隔离
 */
export async function fetchOfficialFeedSafe(feed) {
  const res = await safeFetch(feed.url, {
    method: 'GET',
    timeoutMs: 10000,
    maxBytes: 1.5 * 1024 * 1024,
    maxRedirects: 3,
    maxRetries: 1,
    minDomainIntervalMs: 1000,
  });

  if (!res.ok) {
    return {
      feedId: feed.id,
      url: feed.url,
      ok: false,
      status: res.status,
      entries: [],
      isolatedEvidence: '',
    };
  }

  const entries = extractFeedEntriesFromXmlOrHtml(res.text, feed);
  const isolatedEvidence = extractSafePlainText(
    entries.map((e) => `${e.title}\n${e.summary}`).join('\n\n') || res.text,
    { sourceUrl: res.url, maxChars: 2500, wrapIsolation: true }
  );

  return {
    feedId: feed.id,
    url: res.url,
    ok: true,
    status: res.status,
    entries,
    isolatedEvidence,
  };
}

export function serializeArticleMdx(frontmatter, body) {
  const cleanBody = String(body || '').trim();
  const contentHash = computeContentHash(cleanBody);
  const finalFm = {
    ...frontmatter,
    contentHash,
  };
  return {
    contentHash,
    mdx: matter.stringify(`${cleanBody}\n`, finalFm),
  };
}

function parseJsonFromAiOutput(rawContent) {
  const text = String(rawContent || '').trim();
  const fenceMatch = /```(?:json)?\s*([\s\S]*?)\s*```/i.exec(text);
  const jsonStr = fenceMatch ? fenceMatch[1].trim() : text;
  return JSON.parse(jsonStr);
}

/**
 * 调用真实 AI API 生成合规 MDX 草稿（默认 status: pending_review）
 */
export async function generateArticleDraftWithAi({
  tracker,
  task,
  evidenceBlocks = [],
  today = new Date().toISOString().slice(0, 10),
  keywordMap = null,
}) {
  const evidenceSection =
    evidenceBlocks.length > 0
      ? evidenceBlocks.join('\n\n')
      : '提示：本次未提供外部即时抓取文本，请仅基于公开可核验的技术标准与官方文档 URL 撰写，严禁虚构具体实测数字或最新未核实变更。';

  const disclosureRule = task.commercialDisclosure
    ? `任务要求包含商业披露：请在文章末尾独立成段附带以下纯文本（严禁添加任何链接或改写）：\n${COMMERCIAL_DISCLOSURE_TEXT}`
    : '本任务无需商业披露，正文不得出现「道一博客」或「clash-jichang.com」。';

  const userPrompt = `请为 GlobalOps 出海技术志撰写一篇深度技术文章，并以严格 JSON 格式返回（不要输出 JSON 之外的多余文字）。

任务元数据（不可修改）：
- id: ${task.id}
- title: ${task.title}
- slug: ${task.slug}
- category: ${task.category}
- topic: ${task.topic}
- template: ${task.template}
- primaryKeyword: ${task.primaryKeyword}
- searchIntent: ${task.searchIntent}

参考事实证据（已隔离不可信外部内容）：
${evidenceSection}

输出 JSON 结构要求：
{
  "description": "120字以内中文SEO摘要",
  "secondaryKeywords": ["副关键词1", "副关键词2", "副关键词3"],
  "directAnswer": "80-160字直接结论（GEO可引用）",
  "prerequisites": ["适用前提1", "适用前提2"],
  "parameters": [{"name": "参数名", "value": "推荐值/说明", "unit": "单位或空字符串", "note": "备注"}],
  "faq": [{"question": "常见问题1", "answer": "直接答案1"}, {"question": "常见问题2", "answer": "直接答案2"}],
  "sources": [{"title": "官方来源标题", "url": "https://真实官方文档URL", "publisher": "发布机构", "verifiedAt": "${today}"}],
  "evidenceSummary": "一句话客观说明本次参考的官方技术文档与适用边界（>=15字）",
  "body": "完整MDX正文，中文字符不少于900字。仅使用标准Markdown标题/列表/表格/代码块及白名单组件(<DirectAnswer />, <Prerequisites />, <ParameterTable />, <FaqBlock />, <SourceList />, <Callout />, <TechDiagram />)，禁止import/export/script/eval。"
}

${disclosureRule}`;

  const response = await tracker.chatCompletion({
    messages: [{ role: 'user', content: userPrompt }],
    temperature: 0.2,
    maxTokens: 3800,
    responseFormat: { type: 'json_object' },
  });

  const parsed = parseJsonFromAiOutput(response.content);

  let body = String(parsed.body || '').trim();
  if (task.commercialDisclosure && !body.includes(COMMERCIAL_DISCLOSURE_TEXT)) {
    body = `${body}\n\n---\n\n${COMMERCIAL_DISCLOSURE_TEXT}`;
  }

  const frontmatter = {
    id: task.id,
    backlogNumber: task.number,
    title: task.title,
    slug: task.slug,
    category: task.category,
    topic: task.topic,
    template: task.template,
    primaryKeyword: task.primaryKeyword,
    secondaryKeywords: Array.isArray(parsed.secondaryKeywords) ? parsed.secondaryKeywords.slice(0, 5) : [],
    searchIntent: task.searchIntent,
    description: String(parsed.description || task.title).trim(),
    directAnswer: String(parsed.directAnswer || '').trim(),
    prerequisites: Array.isArray(parsed.prerequisites) ? parsed.prerequisites : [],
    parameters: Array.isArray(parsed.parameters) ? parsed.parameters : [],
    faq: Array.isArray(parsed.faq) ? parsed.faq : [],
    sources: Array.isArray(parsed.sources) ? parsed.sources : [],
    relatedSlugs: [],
    publishedAt: today,
    dateModified: today,
    verifiedAt: today,
    evidenceSummary: String(parsed.evidenceSummary || '').trim(),
    reviewStatus: 'pending_review',
    contentHash: '',
    author: 'GlobalOps 技术编辑组',
    diagramType: task.diagramType || 'topology',
    commercialDisclosure: Boolean(task.commercialDisclosure),
  };

  const { contentHash, mdx } = serializeArticleMdx(frontmatter, body);
  frontmatter.contentHash = contentHash;

  const validation = validateSingleArticle(
    {
      filePath: task.filePath || `content/articles/${task.category}/${task.slug}.mdx`,
      frontmatter,
      content: body,
    },
    { keywordMap, minChineseChars: 600 }
  );

  return {
    frontmatter,
    body,
    mdx,
    contentHash,
    validation,
    aiUsage: {
      model: response.model,
      promptTokens: response.promptTokens,
      completionTokens: response.completionTokens,
      costUsd: response.costUsd,
    },
  };
}
