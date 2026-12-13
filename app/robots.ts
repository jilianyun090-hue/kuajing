import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/seo';

export const dynamic = 'force-static';

const AI_AND_SEARCH_BOTS = [
  'Baiduspider',
  'Baiduspider-render',
  'Baiduspider-image',
  'Bytespider',
  'YisouSpider',
  'Sogou web spider',
  'Sogou inst spider',
  '360Spider',
  'HaosouSpider',
  'bingbot',
  'Googlebot',
  'Google-Extended',
  'DeepSeekBot',
  'MoonshotBot',
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'PerplexityBot',
  'ClaudeBot',
];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      ...AI_AND_SEARCH_BOTS.map((bot) => ({
        userAgent: bot,
        allow: ['/', '/llms.txt', '/llms-full.txt'],
        disallow: ['/api/', '/_next/static/'],
      })),
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/api/'],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
