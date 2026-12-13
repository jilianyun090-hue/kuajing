import type { MetadataRoute } from 'next';
import { getAllArticles } from '@/lib/content';
import { CATEGORIES, TOPICS } from '@/lib/taxonomy';
import { buildCanonical } from '@/lib/seo';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  const articles = getAllArticles();
  const latestArticleDate = articles.reduce((latest, article) => {
    const raw = article.frontmatter.dateModified || article.frontmatter.publishedAt;
    const parsed = raw ? new Date(raw) : new Date();
    return parsed > latest ? parsed : latest;
  }, new Date('2026-12-12T18:00:00+08:00'));

  const staticPaths = [
    '/',
    '/archive/',
    '/topics/',
    '/tools/',
    '/about/',
    ...Object.values(CATEGORIES).map((c) => c.href),
    ...TOPICS.map((t) => t.href),
  ];

  const entries: MetadataRoute.Sitemap = staticPaths.map((p) => ({
    url: buildCanonical(p),
    lastModified: latestArticleDate,
    changeFrequency: p === '/' ? 'daily' : 'weekly',
    priority: p === '/' ? 1.0 : 0.85,
  }));

  for (const article of articles) {
    entries.push({
      url: buildCanonical(article.url),
      lastModified: new Date(article.frontmatter.dateModified || article.frontmatter.publishedAt),
      changeFrequency: 'weekly',
      priority: article.frontmatter.featured ? 0.9 : 0.75,
    });
  }

  return entries;
}
