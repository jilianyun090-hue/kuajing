import Link from 'next/link';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { NetworkGuideBanner } from '@/components/layout/NetworkGuideBanner';
import { CATEGORIES, TOPICS } from '@/lib/taxonomy';
import { getAllArticles, getArticlesByCategory } from '@/lib/content';
import { buildPageMetadata } from '@/lib/seo';
import type { CategorySlug } from '@/types/content';

export const metadata = buildPageMetadata({
  title: '全站技术文档与长尾排障 HTML 索引目录',
  description:
    'GlobalOps 出海技术志（kuajing.blog）全量 166+ 篇技术指南、长尾报错排查、企业出海加速、全球 CDN 与官方账号安全手册的静态 HTML 目录索引，方便用户与搜索引擎爬虫一站式直达。',
  pathname: '/archive/',
  keywords: ['全站目录', 'HTML站点地图', '长尾问题库索引', 'kuajing.blog'],
});

const ORDERED_CATEGORIES: CategorySlug[] = [
  'accounts',
  'resources',
  'network',
  'ecommerce',
  'social',
  'ai',
  'developer',
];

export default function ArchiveDirectoryPage() {
  const totalCount = getAllArticles().length;

  return (
    <main id="main-content" className="mx-auto max-w-[1400px] px-4 py-6 sm:px-5">
      <Breadcrumbs
        items={[
          { name: '首页', href: '/' },
          { name: '全站文档目录', href: '/archive/' },
        ]}
      />

      <header className="rounded-2xl border border-[#1E3A52] bg-gradient-to-br from-[#0F1E2E] via-[#123346] to-[#0E4D54] p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#5EEAD4]">
            HTML 全站检索目录
          </p>
          <span className="rounded-full bg-[#0F766E]/80 px-3.5 py-1 font-mono text-xs font-medium text-[#CCFBF1] tabular-nums">
            共索引 {totalCount} 篇已核验文章 · {TOPICS.length} 大专题
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          GlobalOps 出海技术志 · 全站文章与长尾问题库总索引
        </h1>
        <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
          集中展示全站所有已通过事实核验的技术指南、报错代码排查与海外账号注册卡点文档，方便读者与百度、Bing、AI 检索爬虫一步发现全站页面。
        </p>
      </header>

      <div className="mt-5">
        <NetworkGuideBanner contextLabel="全站目录说明" />
      </div>

      {/* 专题快速目录 */}
      <section className="mt-6 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <h2 className="m-0 border-b border-slate-100 pb-3 text-base font-bold text-[#151C2C]">
          核心技术专题入口 ({TOPICS.length} 项)
        </h2>
        <ul className="mt-3 grid gap-2 p-0 list-none sm:grid-cols-2 lg:grid-cols-3">
          {TOPICS.map((topic) => (
            <li key={topic.slug}>
              <Link
                href={topic.href}
                className="flex items-center justify-between rounded-lg border border-slate-100 bg-[#FAFBFD] px-3 py-2 text-xs font-medium text-[#151C2C] no-underline hover:border-[#0E7490] hover:text-[#0E7490]"
              >
                <span className="truncate">{topic.title}</span>
                <span className="ml-2 shrink-0 text-[#0E7490]">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {/* 按 7 大频道完整输出全量文章链接 */}
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {ORDERED_CATEGORIES.map((slug) => {
          const cat = CATEGORIES[slug];
          const articles = getArticlesByCategory(slug);
          return (
            <section
              key={slug}
              className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h2 className="m-0 text-base font-bold text-[#151C2C]">
                  <Link href={cat.href} className="text-inherit no-underline hover:text-[#0E7490]">
                    {cat.name}
                  </Link>
                </h2>
                <span className="rounded-full bg-[#EAF4F6] px-2.5 py-0.5 font-mono text-xs font-semibold text-[#0E7490] tabular-nums">
                  {articles.length} 篇
                </span>
              </div>
              <ul className="mt-3 space-y-2 p-0 list-none text-xs sm:text-[13px]">
                {articles.map((article) => (
                  <li key={article.frontmatter.id} className="flex items-baseline justify-between gap-2">
                    <Link
                      href={article.url}
                      className="text-[#334155] no-underline hover:text-[#0E7490] hover:underline"
                    >
                      {article.frontmatter.title}
                    </Link>
                    <span className="shrink-0 font-mono text-[11px] text-[#94A3B8] tabular-nums">
                      {article.frontmatter.verifiedAt}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </main>
  );
}
