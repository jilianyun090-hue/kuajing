import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Compass,
  FolderKanban,
  Layers,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';
import { CATEGORIES, TOPICS } from '@/lib/taxonomy';
import {
  getAllArticles,
  getArticlesByCategory,
  getRecentlyUpdatedArticles,
} from '@/lib/content';
import { buildPageMetadata } from '@/lib/seo';
import { SearchTriggerBar } from '@/components/home/SearchTriggerBar';
import { KeywordChipGrid } from '@/components/home/KeywordChipGrid';
import { NetworkGuideBanner } from '@/components/layout/NetworkGuideBanner';
import type { CategorySlug } from '@/types/content';

export const metadata = buildPageMetadata({
  title: '出海网络加速、跨境加速器原理与AI工具指南 - GlobalOps 出海技术志',
  description:
    '面向跨境电商卖家、出海团队与研发工程师的实用三栏技术知识门户。深度解析出海网络加速、跨境加速器与SD-WAN技术原理、外贸AI工具导航、TikTok直播配置、独立站优化及Google/Apple账号排障。',
  pathname: '/',
  keywords: [
    '出海',
    '出海加速器',
    '跨境加速器原理',
    '跨境电商网络加速',
    'AI工具导航',
    'TikTok直播配置',
    '独立站优化',
    'Netflix错误代码',
    'Google账号验证',
  ],
});

const LEFT_CATEGORIES: CategorySlug[] = [
  'ecommerce',
  'network',
  'social',
  'ai',
  'resources',
  'accounts',
  'developer',
];

const QUICK_TOOL_LINKS = [
  { id: 'bandwidth', title: '直播带宽计算', metric: 'Mbps / 流量', href: '/tools/#bandwidth' },
  { id: 'bitrate', title: 'OBS 码率推荐', metric: '1080p 参数', href: '/tools/#bitrate' },
  { id: 'transfer', title: '跨境传输耗时', metric: 'RTT 折算', href: '/tools/#transfer' },
  { id: 'network-cost', title: '网络成本核算', metric: '月度 TCO', href: '/tools/#network-cost' },
  { id: 'ai-cost', title: 'AI 订阅成本', metric: '席位对比', href: '/tools/#ai-cost' },
  { id: 'site-checklist', title: '独立站巡检清单', metric: '24项导出', href: '/tools/#site-checklist' },
];

const CORE_PORTAL_CARDS = [
  {
    id: 'acceleration',
    badge: '网络加速基建',
    tag: '核心专栏',
    highlighted: true,
    title: '出海网络加速与跨境专线选型',
    meta1Label: '覆盖技术',
    meta1Value: 'IPLC / IEPL / SD-WAN',
    meta2Label: '适用场景',
    meta2Value: '独立站与企业出海',
    desc: '深入对比国际专线、SD-WAN 智能选路与 BGP 优化原理，理清跨境网络延迟、丢包与多分支容灾标准。',
    docHref: '/network/',
    docLabel: '技术专栏',
    ctaHref: '/tools/#network-cost',
    ctaLabel: '成本估算',
  },
  {
    id: 'ai-tools',
    badge: 'AI 生产力矩阵',
    tag: '高频应用',
    highlighted: false,
    title: '外贸 AI 工具导航与成本对比',
    meta1Label: '主流工具',
    meta1Value: 'ChatGPT / Gemini / Claude',
    meta2Label: '核心指标',
    meta2Value: '席位成本与数据合规',
    desc: '结合企业隐私条款与 Token 用量模型，提供跨境选品、多语言本地化与自动化客服提示词实战。',
    docHref: '/ai/',
    docLabel: 'AI 专栏',
    ctaHref: '/tools/#ai-cost',
    ctaLabel: '成本计算',
  },
  {
    id: 'troubleshoot',
    badge: '应用报错排障',
    tag: '高精准长尾',
    highlighted: false,
    title: 'Netflix 报错与流媒体 4K 设置',
    meta1Label: '核心错误',
    meta1Value: 'NW-2-5 / UI-800-3 / M7111',
    meta2Label: '画质要求',
    meta2Value: '15 Mbps · HDCP 2.2',
    desc: '依据 Netflix 官方支持规范拆解客户端联网超时、本地缓存过期与 DRM 降级排查，实现稳定 4K 播放。',
    docHref: '/resources/netflix-error-codes-4k-streaming-troubleshooting/',
    docLabel: '报错排查',
    ctaHref: '/resources/',
    ctaLabel: '应用指南',
  },
  {
    id: 'accounts-fix',
    badge: '账号注册排障',
    tag: '官方规范',
    highlighted: false,
    title: 'Google 手机验证与美区 Apple ID',
    meta1Label: '高频卡点',
    meta1Value: '号码无法验证 / 付款选无',
    meta2Label: '核验准则',
    meta2Value: 'Google / Apple 官方规则',
    desc: '系统解决 Gmail 无法验证电话号码、短信丢失与美区 Apple ID 付款方式找不到“无”选项的五大约束。',
    docHref: '/accounts/google-phone-cannot-be-used-verification/',
    docLabel: 'Google 排障',
    ctaHref: '/accounts/us-apple-id-payment-none-missing-troubleshooting/',
    ctaLabel: 'Apple 排障',
  },
  {
    id: 'tiktok-live',
    badge: '社媒直播运维',
    tag: '推流调优',
    highlighted: false,
    title: 'TikTok 直播带宽与 OBS 编码配置',
    meta1Label: '关键参数',
    meta1Value: 'CBR · Keyint 2s',
    meta2Label: '冗余原则',
    meta2Value: '1.5x 上行带宽保障',
    desc: '核定 1080p60/30 推流码率、音频采样率与跨境上行稳定性要求，一键导出标准 OBS 参数配置。',
    docHref: '/social/',
    docLabel: '社媒专栏',
    ctaHref: '/tools/#bitrate',
    ctaLabel: '码率计算',
  },
  {
    id: 'site-seo',
    badge: '独立站工程',
    tag: '提速与收录',
    highlighted: false,
    title: 'Shopify 提速与百度 / Bing SEO',
    meta1Label: '核心指标',
    meta1Value: 'TTFB / LCP / INP',
    meta2Label: '搜索架构',
    meta2Value: 'Schema · GEO 引用规范',
    desc: '整合 Cloudflare CDN 边缘缓存、静态化渲染与搜索引擎收录排查清单，提升自然流量与 AI 引文覆盖。',
    docHref: '/ecommerce/',
    docLabel: '电商专栏',
    ctaHref: '/tools/#site-checklist',
    ctaLabel: '自检清单',
  },
];

export default function HomePage() {
  const allArticles = getAllArticles();
  const recentUpdates = getRecentlyUpdatedArticles(6);

  const categoryCounts = Object.fromEntries(
    LEFT_CATEGORIES.map((slug) => [slug, getArticlesByCategory(slug).length])
  ) as Record<CategorySlug, number>;

  const hotTargetSlugs = [
    'enterprise-overseas-network-acceleration-sd-wan-guide',
    'enterprise-overseas-global-cdn-acceleration-guide',
    'google-phone-cannot-be-used-verification',
    'netflix-error-codes-4k-streaming-troubleshooting',
    'us-apple-id-payment-none-missing-troubleshooting',
    'iplc-vs-iepl-technical-differences',
  ];
  const hotArticles = hotTargetSlugs
    .map((s) => allArticles.find((a) => a.frontmatter.slug === s))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));

  const sdWanMainArticle = allArticles.find(
    (a) => a.frontmatter.slug === 'enterprise-overseas-network-acceleration-sd-wan-guide'
  );
  const cdnMainArticle = allArticles.find(
    (a) => a.frontmatter.slug === 'enterprise-overseas-global-cdn-acceleration-guide'
  );

  const aiHighlights = getArticlesByCategory('ai').slice(0, 5);
  const longtailSlugs = [
    'google-phone-cannot-be-used-verification',
    'us-apple-id-payment-none-missing-troubleshooting',
    'netflix-error-codes-4k-streaming-troubleshooting',
    'tiktok-live-lag-frame-drop-troubleshooting',
    'apple-app-store-cannot-connect-verification-failed-fix',
    'cloudflare-error-1020-access-denied-fix',
  ];
  const troubleshootHighlights = longtailSlugs
    .map((s) => allArticles.find((a) => a.frontmatter.slug === s))
    .filter((a): a is NonNullable<typeof a> => Boolean(a));
  const networkEcommerceHighlights = [
    ...getArticlesByCategory('network').slice(0, 3),
    ...getArticlesByCategory('ecommerce').slice(0, 3),
  ].slice(0, 6);

  return (
    <main id="main-content" className="mx-auto max-w-[1400px] px-4 py-5 sm:px-5">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[232px_minmax(0,1fr)_272px] lg:items-start">
        {/* ======================== 左侧导航与检索标签栏 ======================== */}
        <aside aria-label="栏目与专题快速导航" className="space-y-4">
          {/* 热门关键词标签云 */}
          <KeywordChipGrid />

          {/* 核心栏目统计列表 */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <span className="h-3.5 w-1 rounded-full bg-[#0F766E]" aria-hidden="true" />
              <h2 className="m-0 text-sm font-bold text-[#151C2C]">核心栏目</h2>
            </div>
            <ul className="m-0 space-y-1 p-0 list-none">
              {LEFT_CATEGORIES.map((slug) => {
                const cat = CATEGORIES[slug];
                return (
                  <li key={slug}>
                    <Link
                      href={cat.href}
                      className="flex items-center justify-between rounded-lg px-2.5 py-2 text-[13px] font-medium text-[#334155] no-underline transition-colors hover:bg-[#EAF4F6] hover:text-[#0F766E]"
                    >
                      <span className="truncate">{cat.shortName}</span>
                      <span className="rounded-full bg-[#F1F5F9] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#64748B] tabular-nums">
                        {categoryCounts[slug]}
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 pt-2.5 border-t border-slate-100">
              <NetworkGuideBanner compact contextLabel="专题加速说明" />
            </div>
          </section>

          {/* 精选技术专题 */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-1 rounded-full bg-[#0E7490]" aria-hidden="true" />
                <h2 className="m-0 text-sm font-bold text-[#151C2C]">精选技术专题</h2>
              </div>
              <Link href="/topics/" className="text-[11px] font-medium text-[#0E7490] no-underline hover:underline">
                全部 →
              </Link>
            </div>
            <ul className="m-0 space-y-1 p-0 list-none">
              {TOPICS.map((topic) => (
                <li key={topic.slug}>
                  <Link
                    href={topic.href}
                    className="flex items-center justify-between rounded-lg px-2 py-1.5 text-xs font-medium text-[#475569] no-underline transition-colors hover:bg-[#F8FAFC] hover:text-[#0E7490]"
                  >
                    <span className="truncate">{topic.shortTitle}</span>
                    <ArrowRight className="h-3 w-3 shrink-0 opacity-45" aria-hidden="true" />
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-3 pt-2.5 border-t border-slate-100">
              <NetworkGuideBanner compact contextLabel="专题加速说明" />
            </div>
          </section>

          {/* 工程工具导航 */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-1 rounded-full bg-[#EA7A1E]" aria-hidden="true" />
                <h2 className="m-0 text-sm font-bold text-[#151C2C]">工具导航</h2>
              </div>
              <Link href="/tools/" className="text-[11px] font-medium text-[#EA7A1E] no-underline hover:underline">
                工作台 →
              </Link>
            </div>
            <ul className="m-0 space-y-1.5 p-0 list-none">
              {QUICK_TOOL_LINKS.map((tool) => (
                <li key={tool.id}>
                  <Link
                    href={tool.href}
                    className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-xs font-medium text-[#334155] no-underline transition-colors hover:bg-[#FFF7ED] hover:text-[#C25E0C]"
                  >
                    <Wrench className="h-3.5 w-3.5 shrink-0 text-[#EA7A1E]" aria-hidden="true" />
                    <span className="truncate">{tool.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-3 pt-2.5 border-t border-slate-100">
              <NetworkGuideBanner compact contextLabel="专题加速说明" />
            </div>
          </section>
        </aside>

        {/* ======================== 中部核心门户与文章矩阵 ======================== */}
        <div className="min-w-0 space-y-4">
          {/* 深蓝青渐变门户 Hero 横幅 */}
          <section className="rounded-2xl border border-[#1E3A52] bg-gradient-to-br from-[#0F1E2E] via-[#123346] to-[#0E4D54] p-6 text-white shadow-sm sm:p-7">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-slate-100">
                <Compass className="h-3.5 w-3.5 text-[#5EEAD4]" aria-hidden="true" />
                GlobalOps 出海技术志
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#0F766E]/80 px-3 py-1 text-[#CCFBF1]">
                已核验 {allArticles.length} 篇实战文档 · 6 款工程计算工具
              </span>
            </div>

            <h1 className="mt-4 text-2xl font-bold tracking-tight text-white sm:text-[28px] sm:leading-snug">
              出海网络加速、跨境加速器原理与 AI 工具全平台技术门户
            </h1>

            <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#CBD5E1]">
              聚焦真实可核验的国际专线与 SD-WAN 网络架构、跨境独立站优化、外贸 AI 生产力工具及 Google / Apple / 海外流媒体客户端排障规范，坚持注明官方依据，不虚构任何评测指标。
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Link
                href="/tools/"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#EA7A1E] px-4 py-2 text-xs font-semibold text-white no-underline shadow-xs transition-colors hover:bg-[#D46A13]"
              >
                <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
                <span>打开 6 大工程计算工具</span>
              </Link>
              <Link
                href="/topics/"
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white no-underline transition-colors hover:bg-white/20"
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>浏览 {TOPICS.length} 大技术专题矩阵</span>
              </Link>
              <Link
                href="/topics/longtail-troubleshooting/"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white no-underline transition-colors hover:bg-[#0D9488]"
              >
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                <span>长尾问题排查库</span>
              </Link>
            </div>
          </section>

          {/* 中央搜索条卡片 */}
          <SearchTriggerBar articleCount={allArticles.length} topicCount={TOPICS.length} />

          {/* 3×2 核心技术专栏与在线出海计算工具矩阵 */}
          <section
            aria-labelledby="tools-heading"
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-4 w-1 rounded-full bg-[#EA7A1E]" aria-hidden="true" />
                  <h2 id="tools-heading" className="m-0 text-base font-bold text-[#151C2C]">
                    核心技术专栏与在线出海计算工具矩阵
                  </h2>
                </div>
                <p className="mt-1 mb-0 text-xs text-[#64748B]">
                  按高频实战需求组织的六大核心技术入口与透明公式计算器，快速直达目标方案与排障文档。
                </p>
              </div>
              <Link href="/tools/" className="text-xs font-semibold text-[#0E7490] no-underline hover:underline">
                打开完整工具台 →
              </Link>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
              {CORE_PORTAL_CARDS.map((card) => (
                <article
                  key={card.id}
                  className={`flex flex-col justify-between rounded-xl border p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm ${
                    card.highlighted
                      ? 'border-[#EA7A1E]/55 bg-gradient-to-b from-[#FFFBF5] to-white'
                      : 'border-slate-200 bg-white hover:border-[#0E7490]/50'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${
                          card.highlighted
                            ? 'bg-[#EA7A1E] text-white'
                            : 'bg-[#0F1E2E] text-white'
                        }`}
                      >
                        {card.badge}
                      </span>
                      <span className="rounded-md bg-[#F1F5F9] px-2 py-0.5 text-[11px] font-medium text-[#475569]">
                        {card.tag}
                      </span>
                    </div>

                    <h3 className="mt-2.5 text-[15px] font-bold leading-snug text-[#151C2C]">
                      {card.title}
                    </h3>

                    <div className="mt-2.5 grid grid-cols-1 gap-1.5 rounded-lg bg-[#F8FAFC] p-2.5 text-xs">
                      <div className="flex items-center justify-between gap-2">
                        <span className="shrink-0 whitespace-nowrap text-[#64748B]">{card.meta1Label}：</span>
                        <span className="truncate font-semibold text-[#0E7490]">{card.meta1Value}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="shrink-0 whitespace-nowrap text-[#64748B]">{card.meta2Label}：</span>
                        <span className="truncate font-medium text-[#334155]">{card.meta2Value}</span>
                      </div>
                    </div>

                    <p className="mt-2.5 line-clamp-2 text-xs leading-relaxed text-[#64748B]">
                      {card.desc}
                    </p>
                  </div>

                  <div className="mt-3.5 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3">
                    <Link
                      href={card.docHref}
                      className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-center text-xs font-semibold text-[#334155] no-underline transition-colors hover:border-[#0E7490] hover:text-[#0E7490]"
                    >
                      {card.docLabel}
                    </Link>
                    <Link
                      href={card.ctaHref}
                      className="rounded-lg bg-[#134E5E] px-2.5 py-1.5 text-center text-xs font-semibold text-white no-underline transition-colors hover:bg-[#0D3C49]"
                    >
                      {card.ctaLabel} →
                    </Link>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-4">
              <NetworkGuideBanner compact contextLabel="专栏与工具加速说明" />
            </div>
          </section>

          {/* 新增核心双板块：企业出海网络加速与 SD-WAN 服务商选型 + 企业出海全球 CDN 加速服务 */}
          <section
            aria-labelledby="enterprise-dual-sections-heading"
            className="grid gap-4 md:grid-cols-2"
          >
            <h2 id="enterprise-dual-sections-heading" className="sr-only">
              企业出海网络加速与全球 CDN 加速核心专题板块
            </h2>

            {/* 板块 A：企业出海网络加速与 SD-WAN 服务商选型 */}
            <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="h-4 w-1 rounded-full bg-[#EA7A1E]" aria-hidden="true" />
                    <h3 className="m-0 text-sm font-bold text-[#151C2C]">
                      企业出海海外网络加速与 SD-WAN 选型
                    </h3>
                  </div>
                  <Link
                    href="/topics/enterprise-overseas-acceleration/"
                    className="shrink-0 text-xs font-medium text-[#0E7490] no-underline hover:underline"
                  >
                    进入板块 →
                  </Link>
                </div>

                {sdWanMainArticle && (
                  <article className="mt-3 rounded-lg border border-slate-100 bg-[#FAFBFD] p-3">
                    <Link
                      href={sdWanMainArticle.url}
                      className="text-sm font-bold leading-snug text-[#151C2C] no-underline hover:text-[#0E7490]"
                    >
                      {sdWanMainArticle.frontmatter.title}
                    </Link>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#64748B]">
                      {sdWanMainArticle.frontmatter.directAnswer}
                    </p>
                  </article>
                )}

                <ul className="mt-3 space-y-1.5 text-xs">
                  <li>
                    <Link href="/network/what-is-sd-wan-enterprise/" className="text-[#334155] no-underline hover:text-[#0E7490] hover:underline">
                      • 企业级 SD-WAN 是什么？架构与多分支选型详解
                    </Link>
                  </li>
                  <li>
                    <Link href="/network/how-to-read-enterprise-network-sla/" className="text-[#334155] no-underline hover:text-[#0E7490] hover:underline">
                      • 企业专线与 SD-WAN 服务协议（SLA）核验指标
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="mt-3.5">
                <NetworkGuideBanner compact contextLabel="企业出海加速" />
              </div>
            </div>

            {/* 板块 B：企业出海全球 CDN 加速服务 */}
            <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="h-4 w-1 rounded-full bg-[#0F766E]" aria-hidden="true" />
                    <h3 className="m-0 text-sm font-bold text-[#151C2C]">
                      企业出海为什么需要全球 CDN 加速服务
                    </h3>
                  </div>
                  <Link
                    href="/topics/global-cdn-acceleration/"
                    className="shrink-0 text-xs font-medium text-[#0E7490] no-underline hover:underline"
                  >
                    进入板块 →
                  </Link>
                </div>

                {cdnMainArticle && (
                  <article className="mt-3 rounded-lg border border-slate-100 bg-[#FAFBFD] p-3">
                    <Link
                      href={cdnMainArticle.url}
                      className="text-sm font-bold leading-snug text-[#151C2C] no-underline hover:text-[#0E7490]"
                    >
                      {cdnMainArticle.frontmatter.title}
                    </Link>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#64748B]">
                      {cdnMainArticle.frontmatter.directAnswer}
                    </p>
                  </article>
                )}

                <ul className="mt-3 space-y-1.5 text-xs">
                  <li>
                    <Link href="/ecommerce/independent-site-cdn-deployment/" className="text-[#334155] no-underline hover:text-[#0E7490] hover:underline">
                      • 独立站全球 CDN 节点布局与回源缓存实战
                    </Link>
                  </li>
                  <li>
                    <Link href="/ecommerce/shopify-global-speed-optimization/" className="text-[#334155] no-underline hover:text-[#0E7490] hover:underline">
                      • Shopify 独立站全球加载速度与 TTFB 优化指南
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="mt-3.5">
                <NetworkGuideBanner compact contextLabel="全球CDN加速" />
              </div>
            </div>
          </section>

          {/* 长尾问题库 · 无竞价报错与卡点排障大全 */}
          <section
            aria-labelledby="troubleshoot-grid-heading"
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
          >
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-4 w-1 rounded-full bg-[#0F766E]" aria-hidden="true" />
                  <h2 id="troubleshoot-grid-heading" className="m-0 text-base font-bold text-[#151C2C]">
                    长尾问题库 · 账号注册、报错代码与跨境配置排查
                  </h2>
                </div>
                <p className="mt-1 mb-0 text-xs text-[#64748B]">
                  专攻低竞争纯实操痛点（收不到验证码 / NW-2-5 / 付款方式没有无 / App Store 无法连接 / Error 1020），一步定位故障。
                </p>
              </div>
              <div className="flex items-center gap-3 text-xs font-medium">
                <Link href="/topics/longtail-troubleshooting/" className="font-semibold text-[#0F766E] no-underline hover:underline">
                  全部长尾问题库 →
                </Link>
                <Link href="/accounts/" className="text-[#0E7490] no-underline hover:underline">
                  账号帮助中心 →
                </Link>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {troubleshootHighlights.map((item) => {
                const cat = CATEGORIES[item.frontmatter.category];
                return (
                  <article
                    key={item.frontmatter.id}
                    className="group relative flex flex-col justify-between rounded-xl border border-slate-200/90 bg-[#FAFBFD] p-3.5 transition-colors hover:border-[#0E7490]/50 hover:bg-white"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="rounded-md bg-[#EAF4F6] px-2 py-0.5 font-medium text-[#0E7490]">
                          {cat?.shortName}
                        </span>
                        <span className="font-mono text-[#94A3B8] tabular-nums">
                          {item.frontmatter.verifiedAt}
                        </span>
                      </div>
                      <h3 className="mt-2 text-sm font-bold leading-snug text-[#151C2C] group-hover:text-[#0E7490]">
                        <Link href={item.url} className="after:absolute after:inset-0 no-underline text-inherit">
                          {item.frontmatter.title}
                        </Link>
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#64748B]">
                        {item.frontmatter.directAnswer || item.frontmatter.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="mt-3.5">
              <NetworkGuideBanner compact contextLabel="排障板块提示" />
            </div>
          </section>

          {/* 出海网络架构与独立站优化精选 */}
          <section
            aria-labelledby="network-ecommerce-heading"
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
          >
            <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <span className="h-4 w-1 rounded-full bg-[#134E5E]" aria-hidden="true" />
                <h2 id="network-ecommerce-heading" className="m-0 text-base font-bold text-[#151C2C]">
                  出海网络架构与跨境电商独立站优化
                </h2>
              </div>
              <div className="flex items-center gap-3 text-xs font-medium">
                <Link href="/network/" className="text-[#0E7490] no-underline hover:underline">
                  出海网络 →
                </Link>
                <Link href="/ecommerce/" className="text-[#0E7490] no-underline hover:underline">
                  跨境电商 →
                </Link>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {networkEcommerceHighlights.map((item) => {
                const cat = CATEGORIES[item.frontmatter.category];
                return (
                  <article
                    key={item.frontmatter.id}
                    className="group relative flex flex-col justify-between rounded-xl border border-slate-200/90 bg-[#FAFBFD] p-3.5 transition-colors hover:border-[#0E7490]/50 hover:bg-white"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="rounded-md bg-[#EBF1F6] px-2 py-0.5 font-medium text-[#1E3A52]">
                          {cat?.shortName}
                        </span>
                        <span className="font-mono text-[#94A3B8] tabular-nums">
                          {item.readingTimeText}
                        </span>
                      </div>
                      <h3 className="mt-2 text-sm font-bold leading-snug text-[#151C2C] group-hover:text-[#0E7490]">
                        <Link href={item.url} className="after:absolute after:inset-0 no-underline text-inherit">
                          {item.frontmatter.title}
                        </Link>
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[#64748B]">
                        {item.frontmatter.directAnswer || item.frontmatter.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
            <div className="mt-3.5">
              <NetworkGuideBanner compact contextLabel="网络与独立站板块提示" />
            </div>
          </section>

          {/* 最近事实核验与内容修订记录 */}
          <section
            aria-labelledby="updates-heading"
            className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                <h2 id="updates-heading" className="m-0 text-base font-bold text-[#151C2C]">
                  最近事实核验与内容修订记录
                </h2>
              </div>
              <Link href="/about/" className="text-xs font-medium text-[#0E7490] no-underline hover:underline">
                审校透明机制 →
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs sm:text-[13px]">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold text-[#64748B]">
                    <th scope="col" className="py-2 pr-3">文档标题</th>
                    <th scope="col" className="py-2 pr-3">栏目</th>
                    <th scope="col" className="py-2 pr-3">核验日期</th>
                    <th scope="col" className="py-2">状态</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentUpdates.map((item) => (
                    <tr key={item.frontmatter.id} className="hover:bg-[#F8FAFC]">
                      <td className="py-2.5 pr-3 font-medium text-[#151C2C]">
                        <Link href={item.url} className="text-[#151C2C] no-underline hover:text-[#0E7490] hover:underline">
                          {item.frontmatter.title}
                        </Link>
                      </td>
                      <td className="py-2.5 pr-3 whitespace-nowrap text-[#64748B]">
                        {CATEGORIES[item.frontmatter.category]?.shortName}
                      </td>
                      <td className="py-2.5 pr-3 font-mono whitespace-nowrap text-[#64748B] tabular-nums">
                        {item.frontmatter.verifiedAt}
                      </td>
                      <td className="py-2.5 whitespace-nowrap">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#EAF4F6] px-2 py-0.5 text-[11px] font-medium text-[#0F766E]">
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          已核验
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>

        {/* ======================== 右侧热门文章与实用速览栏 ======================== */}
        <aside aria-label="热门文章与速览榜单" className="space-y-4">
          {/* 热门排障与技术文章 */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <span className="h-3.5 w-1 rounded-full bg-[#134E5E]" aria-hidden="true" />
              <h2 className="m-0 text-sm font-bold text-[#151C2C]">热门排查文章</h2>
            </div>
            <ul className="m-0 space-y-2.5 p-0 list-none">
              {hotArticles.map((article) => (
                <li key={article.frontmatter.id}>
                  <Link
                    href={article.url}
                    className="group flex items-start gap-2.5 text-[13px] leading-snug font-medium text-[#334155] no-underline hover:text-[#0E7490]"
                  >
                    <span
                      aria-hidden="true"
                      className="mt-1.5 h-2 w-2 shrink-0 rounded-sm bg-[#0E7490]/80 group-hover:bg-[#EA7A1E]"
                    />
                    <span className="line-clamp-2">{article.frontmatter.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-3 pt-2.5 border-t border-slate-100">
              <NetworkGuideBanner compact contextLabel="专题加速说明" />
            </div>
          </section>

          {/* 工程计算工具速览 */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <span className="h-3.5 w-1 rounded-full bg-[#EA7A1E]" aria-hidden="true" />
                <h2 className="m-0 text-sm font-bold text-[#151C2C]">6 大工具速览</h2>
              </div>
              <Link href="/tools/" className="text-[11px] font-medium text-[#0E7490] no-underline hover:underline">
                全部工具 →
              </Link>
            </div>
            <ul className="m-0 divide-y divide-slate-100 p-0 list-none">
              {QUICK_TOOL_LINKS.map((tool) => (
                <li key={tool.id} className="flex items-center justify-between gap-2 py-2 first:pt-0 last:pb-0">
                  <div className="min-w-0">
                    <Link
                      href={tool.href}
                      className="block truncate text-xs font-semibold text-[#151C2C] no-underline hover:text-[#0E7490]"
                    >
                      {tool.title}
                    </Link>
                    <span className="text-[11px] text-[#94A3B8]">{tool.metric}</span>
                  </div>
                  <Link
                    href={tool.href}
                    className="shrink-0 rounded-md border border-slate-200 bg-[#F8FAFC] px-2 py-1 text-[11px] font-medium text-[#334155] no-underline transition-colors hover:border-[#0E7490] hover:text-[#0E7490]"
                  >
                    直达
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-3 pt-2.5 border-t border-slate-100">
              <NetworkGuideBanner compact contextLabel="专题加速说明" />
            </div>
          </section>

          {/* 最新 AI 工具导航 */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
                <h2 className="m-0 text-sm font-bold text-[#151C2C]">最新 AI 工具指南</h2>
              </div>
              <Link href="/ai/" className="text-[11px] font-medium text-[#0E7490] no-underline hover:underline">
                更多 →
              </Link>
            </div>
            <ul className="m-0 space-y-2 p-0 list-none">
              {aiHighlights.map((item) => (
                <li key={item.frontmatter.id}>
                  <Link
                    href={item.url}
                    className="flex items-start gap-2 text-xs leading-relaxed text-[#475569] no-underline hover:text-[#0E7490]"
                  >
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#0F766E]" aria-hidden="true" />
                    <span className="line-clamp-2">{item.frontmatter.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-3 pt-2.5 border-t border-slate-100">
              <NetworkGuideBanner compact contextLabel="专题加速说明" />
            </div>
          </section>

          {/* 最新发布与更新动态 */}
          <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5">
              <FolderKanban className="h-3.5 w-3.5 text-[#0E7490]" aria-hidden="true" />
              <h2 className="m-0 text-sm font-bold text-[#151C2C]">最新发布内容</h2>
            </div>
            <ul className="m-0 space-y-2.5 p-0 list-none">
              {recentUpdates.map((item) => (
                <li key={item.frontmatter.id}>
                  <Link
                    href={item.url}
                    className="flex items-start justify-between gap-2 text-xs leading-snug text-[#334155] no-underline hover:text-[#0E7490]"
                  >
                    <span className="line-clamp-2">{item.frontmatter.title}</span>
                    <span className="shrink-0 font-mono text-[11px] text-[#94A3B8] tabular-nums">
                      {item.frontmatter.verifiedAt.slice(5)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-3 pt-2.5 border-t border-slate-100">
              <NetworkGuideBanner compact contextLabel="专题加速说明" />
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
