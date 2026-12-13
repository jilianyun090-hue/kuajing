import type { Metadata } from 'next';
import './globals.css';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { SearchDialog } from '@/components/layout/SearchDialog';
import { AmbientBackground } from '@/components/layout/AmbientBackground';
import { buildOrganizationJsonLd, buildWebsiteJsonLd, safeJsonLd, SITE_NAME, SITE_URL } from '@/lib/seo';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME} | 出海网络加速、跨境加速器原理与AI工具指南`,
    template: `%s | ${SITE_NAME}`,
  },
  description:
    '专注跨境电商出海、网络加速器技术原理、国际专线与SD-WAN选型、TikTok直播配置、外贸AI工具导航及Google/Apple账号官方安全指南的独立技术媒体。',
  keywords: [
    '出海',
    '跨境电商网络加速',
    '跨境加速器原理',
    'AI工具导航',
    'TikTok直播配置',
    '外贸独立站优化',
    '国际专线',
    'SD-WAN',
    'Google账号注册',
  ],
  alternates: {
    canonical: `${SITE_URL}/`,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const orgJsonLd = buildOrganizationJsonLd();
  const websiteJsonLd = buildWebsiteJsonLd();
  const baiduVerify =
    process.env.BAIDU_SITE_VERIFICATION ||
    process.env.NEXT_PUBLIC_BAIDU_SITE_VERIFICATION ||
    'codeva-IXuqqa1Tlw';
  const bingVerify = process.env.BING_SITE_VERIFICATION || process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION;

  return (
    <html lang="zh-CN">
      <head>
        <meta httpEquiv="Cache-Control" content="no-transform" />
        <meta httpEquiv="Cache-Control" content="no-siteapp" />
        <meta name="renderer" content="webkit" />
        <link rel="alternate" type="text/plain" title="LLMs GEO Index" href={`${SITE_URL}/llms.txt`} />
        <link rel="alternate" type="text/plain" title="LLMs Full Corpus" href={`${SITE_URL}/llms-full.txt`} />
        {baiduVerify ? <meta name="baidu-site-verification" content={baiduVerify} /> : null}
        {bingVerify ? <meta name="msvalidate.01" content={bingVerify} /> : null}
      </head>
      <body className="relative min-h-screen bg-[#F3F5F8] text-[#151C2C] antialiased selection:bg-[#0E7490] selection:text-white">
        <AmbientBackground />
        <a href="#main-content" className="skip-link visually-hidden">
          跳至正文内容
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(orgJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(websiteJsonLd) }}
        />
        <SiteHeader />
        {children}
        <SiteFooter />
        <SearchDialog />
      </body>
    </html>
  );
}
