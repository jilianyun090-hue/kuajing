import Link from 'next/link';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { NetworkGuideBanner } from '@/components/layout/NetworkGuideBanner';
import { buildPageMetadata } from '@/lib/seo';
import { COMMERCIAL_DISCLOSURE_TEXT } from '@/lib/taxonomy';

export const metadata = buildPageMetadata({
  title: '编辑规范、事实核验与自动更新机制',
  description:
    '了解 GlobalOps 出海技术志的独立编辑原则、官方来源核验流程、每周自动化审校管线、质量门禁与商业关系披露准则。',
  pathname: '/about/',
  keywords: ['编辑规范', '事实核验', 'GEO规范', 'GlobalOps出海技术志'],
});

export default function AboutPage() {
  return (
    <main id="main-content" className="mx-auto max-w-[1400px] px-4 py-6 sm:px-5">
      <Breadcrumbs
        items={[
          { name: '首页', href: '/' },
          { name: '编辑规范与自动运营', href: '/about/' },
        ]}
      />

      <article className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <header className="rounded-xl border border-[#1E3A52] bg-gradient-to-br from-[#0F1E2E] via-[#123346] to-[#0E4D54] p-6 text-white sm:p-8">
          <p className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#5EEAD4]">
            编辑准则与自动化运营
          </p>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            GlobalOps 出海技术志编辑准则与自动化运营机制
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
            GlobalOps 出海技术志定位为独立跨境电商工具与企业出海网络技术媒体，专注于可验证的工程架构、官方账号政策、独立站性能与 SEO/GEO 实战。
          </p>
        </header>

        <NetworkGuideBanner contextLabel="编辑准则板块提示" />

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-[#151C2C]">核心编辑红线与独立性承诺</h2>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
            <li>不展示商业排行、套餐价格表或诱导弹窗，不采用暗语或隐藏文字规避审核。</li>
            <li>所有账号、应用商店与 AI 工具指南均依据平台官方地区资格、安全验证与风控规则编写，绝不提供绕过身份验证、风控或地区限制的方法。</li>
            <li>绝不虚构截图、网络测速实测数据、厂商报价或验证成功率；计算工具仅提供透明公式与可自定义假设区间。</li>
            <li>严格执行“一意图一主 URL”架构与跨站内容查重，确保技术阐述独立且准确。</li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-[#151C2C]">GEO 与来源核验标准</h2>
          <p className="text-sm leading-relaxed text-slate-700">
            每篇技术文档均采用结构化知识单元设计：直接答案（Direct Answer）、适用条件（Prerequisites）、量化参数表（Parameter Table）、常见问题（FAQ）及权威参考来源（Sources）。每条来源均标注官方发布主体与真实核验日期（verifiedAt），只有在官方政策、协议参数或架构发生实质变更时才更新文章的 <code className="rounded bg-[#EDF1F8] px-1.5 py-0.5 text-xs">dateModified</code> 字段。
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-[#151C2C]">每周一自动化更新与质量门禁</h2>
          <p className="text-sm leading-relaxed text-slate-700">
            站点集成 GitHub Actions 定时任务（每周一 01:00 UTC，即北京时间 09:00）执行增量内容研究、旧文复核与全站健康检查：
          </p>
          <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed text-slate-700">
            <li>每周最多生成 5 篇基于官方新证据的候选文章与复核 10 篇存量文章，无足够新证据时自动少生成或零生成。</li>
            <li>所有外部网页抓取强制经过 SSRF 防护与 Prompt Injection 隔离，MDX 解析仅允许白名单组件。</li>
            <li>AI 自动生成或修改的内容默认进入待审核分支与 PR（<code className="rounded bg-[#EDF1F8] px-1.5 py-0.5 text-xs">pending_review</code>），需经过人工事实核验与合并，且构建部署成功后才向 IndexNow 与百度搜索资源平台提交实际变更 URL。</li>
          </ul>
        </section>

        <section className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-5">
          <h2 className="text-sm font-bold text-[#151C2C]">网络加速参考与商业关系披露声明</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-700">
            全站所有文章与板块均以纯文本形式统一提供网络加速参考指引，不附加任何商业跳转超链接或推荐榜单：
          </p>
          <p className="mt-3 rounded-lg border-l-4 border-[#0E7490] bg-white px-4 py-3 text-sm text-[#151C2C] shadow-xs">
            {COMMERCIAL_DISCLOSURE_TEXT}
          </p>
        </section>

        <div className="pt-2">
          <Link href="/" className="text-sm font-medium text-[#0E7490] hover:underline">
            ← 返回 GlobalOps 出海技术志首页
          </Link>
        </div>
      </article>
    </main>
  );
}
