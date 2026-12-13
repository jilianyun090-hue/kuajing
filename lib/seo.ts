import type { Metadata } from 'next';
import type { ArticleRecord } from '@/types/content';

export const SITE_URL = (process.env.SITE_URL || 'https://kuajing.blog').replace(/\/+$/, '');
export const SITE_NAME = process.env.SITE_NAME || 'GlobalOps 出海技术志';

export function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, '\\u003c').replace(/>/g, '\\u003e');
}

export function buildCanonical(pathname: string): string {
  const clean = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const withSlash = clean.endsWith('/') ? clean : `${clean}/`;
  return `${SITE_URL}${withSlash}`;
}

export function buildPageMetadata({
  title,
  description,
  pathname,
  keywords,
  type = 'website',
  publishedTime,
  modifiedTime,
}: {
  title: string;
  description: string;
  pathname: string;
  keywords?: string[];
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
}): Metadata {
  const canonical = buildCanonical(pathname);
  const otherMeta: Record<string, string> = {
    'applicable-device': 'pc,mobile',
    'mobile-agent': `format=html5;url=${canonical}`,
  };
  if (publishedTime) {
    otherMeta['bytedance:published_time'] = `${publishedTime}T09:00:00+08:00`;
    otherMeta['article:published_time'] = `${publishedTime}T09:00:00+08:00`;
  }
  if (modifiedTime) {
    otherMeta['bytedance:updated_time'] = `${modifiedTime}T09:00:00+08:00`;
    otherMeta['article:modified_time'] = `${modifiedTime}T09:00:00+08:00`;
  }

  return {
    title,
    description,
    keywords,
    alternates: {
      canonical,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-snippet': -1,
        'max-image-preview': 'large',
        'max-video-preview': -1,
      },
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: SITE_NAME,
      locale: 'zh_CN',
      type,
      ...(publishedTime ? { publishedTime } : {}),
      ...(modifiedTime ? { modifiedTime } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
    other: otherMeta,
  };
}

export function buildOrganizationJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: SITE_NAME,
    alternateName: ['kuajing.blog', 'GlobalOps 出海技术志'],
    url: `${SITE_URL}/`,
    description:
      '独立跨境电商工具与企业出海网络技术媒体，专注出海网络加速、全球CDN架构、SD-WAN选型、AI生产力工具与官方账号合规排障指南。',
    publishingPrinciples: `${SITE_URL}/about/`,
    knowsAbout: [
      '企业出海网络加速',
      '全球 CDN 加速架构',
      'SD-WAN 与国际专线',
      '外贸独立站性能优化',
      '海外 AI 生产力工具',
      'Google 与 Apple 账号合规排障',
    ],
  };
}

export function buildWebsiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    alternateName: 'kuajing.blog',
    url: `${SITE_URL}/`,
    inLanguage: 'zh-CN',
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    },
  };
}

export function buildBreadcrumbJsonLd(items: Array<{ name: string; href: string }>) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: item.name,
      item: buildCanonical(item.href),
    })),
  };
}

export function buildArticleJsonLd(article: ArticleRecord) {
  const fm = article.frontmatter;
  const canonical = buildCanonical(article.url);
  return {
    '@context': 'https://schema.org',
    '@type': 'TechArticle',
    headline: fm.title,
    description: fm.description,
    abstract: fm.directAnswer || fm.description,
    mainEntityOfPage: canonical,
    url: canonical,
    datePublished: fm.publishedAt,
    dateModified: fm.dateModified,
    isAccessibleForFree: true,
    author: {
      '@type': 'Organization',
      name: fm.author || SITE_NAME,
      url: `${SITE_URL}/about/`,
    },
    publisher: {
      '@type': 'Organization',
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    },
    keywords: [fm.primaryKeyword, ...(fm.secondaryKeywords || [])].join(', '),
    citation: (fm.sources || []).map((s) => ({
      '@type': 'CreativeWork',
      name: s.title,
      url: s.url,
      publisher: s.publisher,
    })),
    inLanguage: 'zh-CN',
  };
}

export function buildFaqJsonLd(article: ArticleRecord) {
  const faq = article.frontmatter.faq || [];
  if (faq.length === 0) return null;
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faq.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}
