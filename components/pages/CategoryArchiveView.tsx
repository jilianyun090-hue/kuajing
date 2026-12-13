import Link from 'next/link';
import type { CategorySlug } from '@/types/content';
import { CATEGORIES, TOPICS } from '@/lib/taxonomy';
import { getArticlesByCategory } from '@/lib/content';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { NetworkGuideBanner } from '@/components/layout/NetworkGuideBanner';
import { ArticleCard } from '@/components/article/ArticleCard';

export function CategoryArchiveView({ categorySlug }: { categorySlug: CategorySlug }) {
  const meta = CATEGORIES[categorySlug];
  const articles = getArticlesByCategory(categorySlug);
  const relatedTopics = TOPICS.filter(
    (t) => t.category === categorySlug || meta.featuredTopics.includes(t.slug)
  );

  const breadcrumbItems = [
    { name: '首页', href: '/' },
    ...(categorySlug === 'accounts' ? [{ name: '全球工具', href: '/resources/' }] : []),
    { name: meta.name, href: meta.href },
  ];

  return (
    <main id="main-content" className="mx-auto max-w-[1400px] px-4 py-6 sm:px-5">
      <Breadcrumbs items={breadcrumbItems} />

      <header className="rounded-2xl border border-[#1E3A52] bg-gradient-to-br from-[#0F1E2E] via-[#123346] to-[#0E4D54] p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#5EEAD4]">
            {meta.shortName}技术专栏
          </p>
          <span className="rounded-full bg-[#0F766E]/80 px-3.5 py-1 font-mono text-xs font-medium text-[#CCFBF1] tabular-nums">
            已收录 {articles.length} 篇核验文档
          </span>
        </div>

        <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          {meta.name}
        </h1>
        <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
          {meta.description}
        </p>

        {categorySlug === 'resources' && (
          <div className="mt-5 grid gap-3.5 md:grid-cols-2">
            <div className="rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur-xs">
              <p className="text-sm font-bold text-white">
                Google 账号与注册卡点排障专栏 (/accounts/)
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">
                集中覆盖 Google 账号注册、Gmail 邮箱「无法验证此电话号码」、短信验证码丢失、Authenticator 换机迁移与 Apple ID 付款方式「无（None）」排查。
              </p>
              <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold">
                <Link href="/accounts/" className="text-[#5EEAD4] hover:underline">
                  进入账号帮助中心 →
                </Link>
                <Link
                  href="/accounts/google-phone-cannot-be-used-verification/"
                  className="text-[#5EEAD4] hover:underline"
                >
                  电话号码无法验证排查 →
                </Link>
                <Link
                  href="/accounts/us-apple-id-payment-none-missing-troubleshooting/"
                  className="text-[#5EEAD4] hover:underline"
                >
                  Apple ID 付款方式选无 →
                </Link>
              </div>
            </div>

            <div className="rounded-xl border border-[#EA7A1E]/40 bg-white/10 p-4 backdrop-blur-xs">
              <p className="text-sm font-bold text-white">
                海外流媒体客户端与报错代码排障
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-200">
                围绕海外流媒体平台客户端常见错误代码（如 Netflix NW-2-5、UI-800-3、M7111-5059）、4K Ultra HD 带宽要求、HEVC/HDCP 2.2 硬件检测与设备地区政策。
              </p>
              <div className="mt-3 flex flex-wrap gap-3 text-xs font-semibold">
                <Link
                  href="/resources/netflix-error-codes-4k-streaming-troubleshooting/"
                  className="text-[#FDBA74] hover:underline"
                >
                  Netflix 客户端错误代码与 4K 排查 →
                </Link>
                <Link
                  href="/resources/overseas-app-store-region-policies/"
                  className="text-[#FDBA74] hover:underline"
                >
                  海外应用商店地区规则 →
                </Link>
              </div>
            </div>
          </div>
        )}

        {relatedTopics.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2 border-t border-white/10 pt-4">
            <span className="self-center text-xs font-medium text-slate-300">关联专题：</span>
            {relatedTopics.map((topic) => (
              <Link
                key={topic.slug}
                href={topic.href}
                className="rounded-lg border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-white no-underline transition-colors hover:bg-[#0F766E]"
              >
                {topic.shortTitle}
              </Link>
            ))}
          </div>
        )}
      </header>

      <div className="mt-5">
        <NetworkGuideBanner contextLabel={`${meta.shortName}板块说明`} />
      </div>

      <section className="mt-6" aria-label={`${meta.name}文章列表`}>
        {articles.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center text-sm text-[#64748B]">
            该栏目内容正在通过质量门禁审核入库中。
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => (
              <ArticleCard key={article.frontmatter.id} article={article} />
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
