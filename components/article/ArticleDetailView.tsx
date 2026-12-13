import Link from 'next/link';
import { Calendar, CheckCircle2, Clock, FileCheck2, Tag } from 'lucide-react';
import type { ArticleRecord } from '@/types/content';
import { CATEGORIES, TOPICS } from '@/lib/taxonomy';
import { buildArticleJsonLd, buildFaqJsonLd, safeJsonLd } from '@/lib/seo';
import { getRelatedArticles } from '@/lib/content';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { ReadingProgress } from '@/components/article/ReadingProgress';
import { TableOfContents } from '@/components/article/TableOfContents';
import { MdxRenderer } from '@/components/mdx/MdxRenderer';
import { CommercialDisclosure } from '@/components/mdx/MdxRegistry';
import { ArticleCard } from '@/components/article/ArticleCard';

export function ArticleDetailView({ article }: { article: ArticleRecord }) {
  const fm = article.frontmatter;
  const cat = CATEGORIES[fm.category];
  const topicMeta = TOPICS.find((t) => t.slug === fm.topic);
  const related = getRelatedArticles(article, 4);
  const articleJsonLd = buildArticleJsonLd(article);
  const faqJsonLd = buildFaqJsonLd(article);

  const breadcrumbItems = [
    { name: '首页', href: '/' },
    ...(fm.category === 'accounts' ? [{ name: '全球工具', href: '/resources/' }] : []),
    { name: cat.name, href: cat.href },
    { name: fm.title, href: article.url },
  ];

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: safeJsonLd(articleJsonLd) }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd(faqJsonLd) }}
        />
      )}

      <main id="main-content" className="mx-auto max-w-[1400px] px-4 py-6 sm:px-5">
        <Breadcrumbs items={breadcrumbItems} />

        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
          <article className="min-w-0 rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:p-9">
            <header className="border-b border-slate-200 pb-6">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                <Link
                  href={cat.href}
                  className="rounded-md bg-[#EAF4F6] px-2.5 py-1 text-[#0E7490] no-underline transition-colors hover:bg-[#0E7490] hover:text-white"
                >
                  {cat.name}
                </Link>
                {topicMeta && (
                  <Link
                    href={topicMeta.href}
                    className="rounded-md border border-slate-200 bg-[#F8FAFC] px-2.5 py-1 text-[#64748B] no-underline transition-colors hover:border-[#0E7490] hover:text-[#0E7490]"
                  >
                    专题：{topicMeta.shortTitle}
                  </Link>
                )}
              </div>

              <h1 className="mt-4 text-2xl font-bold tracking-tight text-[#151C2C] sm:text-3xl lg:text-4xl">
                {fm.title}
              </h1>

              <p className="mt-3 text-base leading-relaxed text-[#64748B]">
                {fm.description}
              </p>

              <dl className="mt-5 grid gap-3 border-t border-slate-100 pt-4 text-xs text-[#64748B] sm:grid-cols-4">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#0E7490]" aria-hidden="true" />
                  <dt className="sr-only">发布日期</dt>
                  <dd className="tabular-nums">发布：{fm.publishedAt}</dd>
                </div>
                <div className="flex items-center gap-1.5">
                  <FileCheck2 className="h-3.5 w-3.5 text-[#EA7A1E]" aria-hidden="true" />
                  <dt className="sr-only">实质更新日期</dt>
                  <dd className="tabular-nums">更新：{fm.dateModified}</dd>
                </div>
                <div className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                  <dt className="sr-only">来源核验日期</dt>
                  <dd className="tabular-nums">核验：{fm.verifiedAt}</dd>
                </div>
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-[#64748B]" aria-hidden="true" />
                  <dt className="sr-only">阅读时间</dt>
                  <dd className="tabular-nums">
                    {article.readingTimeText} · {article.wordCount} 字
                  </dd>
                </div>
              </dl>

              <div className="mt-4 flex flex-wrap items-center gap-2 text-xs">
                <span className="inline-flex items-center gap-1 text-[#64748B]">
                  <Tag className="h-3.5 w-3.5" aria-hidden="true" />
                  核心关键词：
                </span>
                <span className="rounded-md border border-[#0E7490]/25 bg-[#EAF4F6] px-2.5 py-0.5 font-medium text-[#0E7490]">
                  {fm.primaryKeyword}
                </span>
                {fm.secondaryKeywords?.map((kw) => (
                  <span key={kw} className="rounded-full border border-slate-200 px-2.5 py-0.5 text-[#64748B]">
                    {kw}
                  </span>
                ))}
              </div>
            </header>

            <div className="mt-8">
              <MdxRenderer source={article.content} />
              {!article.content.includes('<CommercialDisclosure') && (
                <CommercialDisclosure variant="network" />
              )}
            </div>

            <footer className="mt-10 rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-4 text-xs text-[#64748B]">
              <p>证据摘要：{fm.evidenceSummary}</p>
              <p className="mt-1 font-mono">
                内容指纹：{fm.contentHash} · 审核状态：{fm.reviewStatus}
              </p>
            </footer>
          </article>

          <aside className="space-y-6">
            <div className="space-y-6 lg:sticky lg:top-24">
              <TableOfContents headings={article.headings} />

              {topicMeta && (
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                  <p className="text-[11px] font-semibold tracking-wider text-[#0E7490]">
                    专题聚合
                  </p>
                  <h2 className="mt-1 text-base font-bold text-[#151C2C]">{topicMeta.title}</h2>
                  <p className="mt-2 text-xs leading-relaxed text-[#64748B]">
                    {topicMeta.description}
                  </p>
                  <Link
                    href={topicMeta.href}
                    className="mt-3 inline-flex text-xs font-semibold text-[#0E7490] hover:underline"
                  >
                    进入专题全览 →
                  </Link>
                </div>
              )}

              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
                <p className="text-[11px] font-semibold tracking-wider text-[#EA7A1E]">
                  配套工具
                </p>
                <h2 className="mt-1 text-base font-bold text-[#151C2C]">出海计算与自检</h2>
                <ul className="mt-3 space-y-2 text-xs">
                  <li>
                    <Link href="/tools/#bandwidth" className="text-[#0E7490] hover:underline">
                      直播带宽与流量计算器
                    </Link>
                  </li>
                  <li>
                    <Link href="/tools/#transfer" className="text-[#0E7490] hover:underline">
                      跨境文件传输耗时测算
                    </Link>
                  </li>
                  <li>
                    <Link href="/tools/#site-checklist" className="text-[#0E7490] hover:underline">
                      独立站性能与 SEO/GEO 检查清单
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
          </aside>
        </div>

        {related.length > 0 && (
          <section aria-labelledby="related-heading" className="mt-12">
            <div className="mb-5 flex items-baseline justify-between border-b border-slate-200 pb-3">
              <h2 id="related-heading" className="text-xl font-bold text-[#151C2C]">
                延伸阅读与关联指南
              </h2>
              <Link href={cat.href} className="text-sm font-medium text-[#0E7490] hover:underline">
                浏览全部 {cat.name} →
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((item) => (
                <ArticleCard key={item.frontmatter.id} article={item} compact />
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}
