import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CheckSquare } from 'lucide-react';
import { TOPICS, CATEGORIES } from '@/lib/taxonomy';
import { getAllArticles, getArticlesByTopic } from '@/lib/content';
import { buildPageMetadata } from '@/lib/seo';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { NetworkGuideBanner } from '@/components/layout/NetworkGuideBanner';
import { ArticleCard } from '@/components/article/ArticleCard';

export function generateStaticParams() {
  return TOPICS.map((t) => ({ slug: t.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const topic = TOPICS.find((t) => t.slug === slug);
  if (!topic) {
    return buildPageMetadata({
      title: '专题未找到',
      description: '专题页面不存在。',
      pathname: `/topics/${slug}/`,
    });
  }
  return buildPageMetadata({
    title: topic.title,
    description: topic.description,
    pathname: topic.href,
    keywords: [topic.primaryKeyword, topic.shortTitle, '出海技术'],
  });
}

export default async function TopicDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const topic = TOPICS.find((t) => t.slug === slug);
  if (!topic) notFound();

  const articles =
    topic.slug === 'longtail-troubleshooting'
      ? getAllArticles().filter(
          (a) =>
            a.frontmatter.topic === 'longtail-troubleshooting' ||
            a.frontmatter.template === 'diagnostic'
        )
      : getArticlesByTopic(topic.slug);
  const category = CATEGORIES[topic.category];

  return (
    <main id="main-content" className="mx-auto max-w-[1400px] px-4 py-6 sm:px-5">
      <Breadcrumbs
        items={[
          { name: '首页', href: '/' },
          { name: '技术专题', href: '/topics/' },
          { name: topic.shortTitle, href: topic.href },
        ]}
      />

      <header className="rounded-2xl border border-[#1E3A52] bg-gradient-to-br from-[#0F1E2E] via-[#123346] to-[#0E4D54] p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold text-[#5EEAD4]">
            专题核心词：{topic.primaryKeyword}
          </span>
          <Link href={category.href} className="text-xs font-medium text-slate-200 no-underline hover:text-white hover:underline">
            所属主频道：{category.name} →
          </Link>
        </div>

        <h1 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {topic.title}
        </h1>
        <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
          {topic.description}
        </p>

        <div className="mt-5 grid gap-4 border-t border-white/10 pt-5 md:grid-cols-2">
          <div className="rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs">
            <p className="text-xs font-semibold tracking-wider text-[#FDBA74]">
              核心技术指标
            </p>
            <p className="mt-1.5 text-sm font-medium text-white">{topic.metricsLabel}</p>
          </div>
          <div className="rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs">
            <p className="text-xs font-semibold tracking-wider text-[#5EEAD4]">
              实操核验清单
            </p>
            <ul className="mt-1.5 space-y-1 text-xs text-slate-200">
              {topic.keyChecklist.map((item) => (
                <li key={item} className="flex items-start gap-1.5">
                  <CheckSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#5EEAD4]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </header>

      <div className="mt-5">
        <NetworkGuideBanner contextLabel={`${topic.shortTitle}板块说明`} />
      </div>

      <section className="mt-6" aria-label={`${topic.shortTitle}收录文章`}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#151C2C]">
            专题收录文章 ({articles.length} 篇)
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard key={article.frontmatter.id} article={article} />
          ))}
        </div>
      </section>
    </main>
  );
}
