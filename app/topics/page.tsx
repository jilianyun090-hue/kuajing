import Link from 'next/link';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { NetworkGuideBanner } from '@/components/layout/NetworkGuideBanner';
import { TOPICS } from '@/lib/taxonomy';
import { getAllArticles, getArticlesByTopic } from '@/lib/content';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: '出海核心技术专题导航 - 网络加速、全球CDN、AI工具与独立站指南',
  description:
    '涵盖企业出海网络加速、全球CDN加速、跨境电商网络加速、独立站优化、TikTok直播配置、国际专线、SD-WAN、AI工具、GitHub访问加速及Google账号验证核心专题。',
  pathname: '/topics/',
  keywords: ['出海技术专题', '企业出海网络加速', '全球CDN加速', 'SD-WAN', 'AI工具'],
});

export default function TopicsIndexPage() {
  return (
    <main id="main-content" className="mx-auto max-w-[1400px] px-4 py-6 sm:px-5">
      <Breadcrumbs
        items={[
          { name: '首页', href: '/' },
          { name: '技术专题', href: '/topics/' },
        ]}
      />

      <header className="rounded-2xl border border-[#1E3A52] bg-gradient-to-br from-[#0F1E2E] via-[#123346] to-[#0E4D54] p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#5EEAD4]">
            专题聚合中心
          </p>
          <span className="rounded-full bg-[#0F766E]/80 px-3.5 py-1 font-mono text-xs font-medium text-[#CCFBF1] tabular-nums">
            共 {TOPICS.length} 大核心专题板块
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          出海核心技术专题中心
        </h1>
        <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
          围绕“一意图一主 URL”架构，将企业出海网络加速、全球 CDN 加速、SD-WAN 选型、AI 工具应用、海外直播与账号帮助汇聚为体系化的主题支柱页面，便于团队按业务场景快速检索与排查。
        </p>
      </header>

      <div className="mt-5">
        <NetworkGuideBanner contextLabel="全站专题板块说明" />
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {TOPICS.map((topic) => {
          const count =
            topic.slug === 'longtail-troubleshooting'
              ? getAllArticles().filter(
                  (a) =>
                    a.frontmatter.topic === 'longtail-troubleshooting' ||
                    a.frontmatter.template === 'diagnostic'
                ).length
              : getArticlesByTopic(topic.slug).length;
          return (
            <article
              key={topic.slug}
              className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0E7490]/50 hover:shadow-sm motion-reduce:transform-none"
            >
              <div>
                <div className="flex items-center justify-between text-xs">
                  <span className="rounded-md bg-[#EAF4F6] px-2.5 py-0.5 font-medium text-[#0E7490]">
                    {topic.primaryKeyword}
                  </span>
                  <span className="font-mono text-[#64748B] tabular-nums">{count} 篇文档</span>
                </div>
                <h2 className="mt-3 text-lg font-bold text-[#151C2C]">
                  <Link href={topic.href} className="text-inherit no-underline hover:text-[#0E7490]">
                    {topic.title}
                  </Link>
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#64748B]">{topic.description}</p>
                <p className="mt-3 rounded-lg bg-[#F8FAFC] px-3 py-2 text-xs font-medium text-[#334155]">
                  {topic.metricsLabel}
                </p>
              </div>

              <div className="mt-4 border-t border-slate-100 pt-3.5">
                <Link
                  href={topic.href}
                  className="inline-flex items-center text-xs font-semibold text-[#0E7490] no-underline hover:underline"
                >
                  进入专题详情 →
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
