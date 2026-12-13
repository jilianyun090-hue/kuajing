import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import readingTime from 'reading-time';
import type { ArticleFrontmatter, ArticleRecord, CategorySlug } from '@/types/content';
import { CATEGORIES } from '@/lib/taxonomy';

const CONTENT_DIR = path.join(process.cwd(), 'content', 'articles');

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[`*_~[\]()]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export function extractHeadings(markdown: string): Array<{ id: string; text: string; level: 2 | 3 }> {
  const headings: Array<{ id: string; text: string; level: 2 | 3 }> = [];
  const lines = markdown.split('\n');
  let inCodeBlock = false;
  const usedIds = new Map<string, number>();

  for (const line of lines) {
    if (line.trim().startsWith('```')) {
      inCodeBlock = !inCodeBlock;
      continue;
    }
    if (inCodeBlock) continue;

    const match = /^(#{2,3})\s+(.+)$/.exec(line.trim());
    if (!match) continue;

    const level = match[1].length as 2 | 3;
    const rawText = match[2].replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').trim();
    let id = slugifyHeading(rawText) || `section-${headings.length + 1}`;
    const count = usedIds.get(id) ?? 0;
    usedIds.set(id, count + 1);
    if (count > 0) {
      id = `${id}-${count + 1}`;
    }

    headings.push({ id, text: rawText, level });
  }

  return headings;
}

function walkMdxFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...walkMdxFiles(full));
    } else if (entry.isFile() && (entry.name.endsWith('.mdx') || entry.name.endsWith('.md'))) {
      files.push(full);
    }
  }
  return files;
}

let cachedArticles: ArticleRecord[] | null = null;

export function getAllArticles(includeNonPublished = false): ArticleRecord[] {
  if (cachedArticles && !includeNonPublished && process.env.NODE_ENV === 'production') {
    return cachedArticles;
  }

  const files = walkMdxFiles(CONTENT_DIR);
  const articles: ArticleRecord[] = [];

  for (const filePath of files) {
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = matter(raw);
    const fm = parsed.data as ArticleFrontmatter;
    if (!fm || !fm.slug || !fm.category) continue;
    if (!includeNonPublished && fm.reviewStatus !== 'published') continue;

    const headings = extractHeadings(parsed.content);
    const stats = readingTime(parsed.content, { wordsPerMinute: 300 });
    const categoryMeta = CATEGORIES[fm.category];
    const baseHref = categoryMeta ? categoryMeta.href : `/${fm.category}/`;
    const url = `${baseHref}${fm.slug}/`;

    articles.push({
      frontmatter: fm,
      content: parsed.content,
      url,
      filePath,
      headings,
      wordCount: parsed.content.replace(/\s+/g, '').length,
      readingTimeText: `${Math.max(3, Math.ceil(stats.minutes))} 分钟阅读`,
    });
  }

  articles.sort((a, b) => (a.frontmatter.backlogNumber ?? 999) - (b.frontmatter.backlogNumber ?? 999));

  if (!includeNonPublished && process.env.NODE_ENV === 'production') {
    cachedArticles = articles;
  }
  return articles;
}

export function getArticlesByCategory(category: CategorySlug): ArticleRecord[] {
  return getAllArticles().filter((a) => a.frontmatter.category === category);
}

export function getArticlesByTopic(topicSlug: string): ArticleRecord[] {
  return getAllArticles().filter((a) => a.frontmatter.topic === topicSlug);
}

export function getArticleBySlug(category: CategorySlug, slug: string): ArticleRecord | undefined {
  return getAllArticles().find(
    (a) => a.frontmatter.category === category && a.frontmatter.slug === slug
  );
}

export function getRelatedArticles(article: ArticleRecord, limit = 4): ArticleRecord[] {
  const all = getAllArticles();
  const bySlug = new Map(all.map((a) => [a.frontmatter.slug, a]));
  const explicit: ArticleRecord[] = [];

  for (const s of article.frontmatter.relatedSlugs ?? []) {
    const found = bySlug.get(s);
    if (found && found.frontmatter.slug !== article.frontmatter.slug) {
      explicit.push(found);
    }
  }

  if (explicit.length >= limit) return explicit.slice(0, limit);

  const sameTopic = all.filter(
    (a) =>
      a.frontmatter.slug !== article.frontmatter.slug &&
      !explicit.some((e) => e.frontmatter.slug === a.frontmatter.slug) &&
      (a.frontmatter.topic === article.frontmatter.topic ||
        a.frontmatter.category === article.frontmatter.category)
  );

  return [...explicit, ...sameTopic].slice(0, limit);
}

export function getRecentlyUpdatedArticles(limit = 8): ArticleRecord[] {
  return [...getAllArticles()]
    .sort((a, b) => b.frontmatter.dateModified.localeCompare(a.frontmatter.dateModified))
    .slice(0, limit);
}
