import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { NetworkGuideBanner } from '@/components/layout/NetworkGuideBanner';
import { ToolsHub } from '@/components/tools/ToolsHub';
import { buildPageMetadata } from '@/lib/seo';

export const metadata = buildPageMetadata({
  title: '出海工程计算工具与独立站自检清单 - 直播带宽、码率与AI成本测算',
  description:
    '免费提供 TikTok 直播带宽与流量计算器、OBS 编码码率推荐、跨境文件传输耗时测算、企业出海网络成本估算、AI 团队订阅预算与独立站 SEO/GEO 检查清单。',
  pathname: '/tools/',
  keywords: ['直播带宽计算器', 'OBS码率推荐', '文件传输时间计算', '独立站SEO检查清单', 'AI成本估算', '出海工具'],
});

export default function ToolsPage() {
  return (
    <main id="main-content" className="mx-auto max-w-[1400px] px-4 py-6 sm:px-5">
      <Breadcrumbs
        items={[
          { name: '首页', href: '/' },
          { name: '工程计算工具', href: '/tools/' },
        ]}
      />

      <header className="mb-5 rounded-2xl border border-[#1E3A52] bg-gradient-to-br from-[#0F1E2E] via-[#123346] to-[#0E4D54] p-6 text-white shadow-sm sm:p-8">
        <p className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-[#5EEAD4]">
          在线计算与巡检工具
        </p>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
          出海工程计算工具与性能检查清单
        </h1>
        <p className="mt-2.5 max-w-3xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base">
          所有计算工具均基于公开网络传输公式、编码规范与成本结构模型编写，计算过程完全在本地浏览器完成，不收集敏感商业数据，亦不提供任何厂商绑定报价。
        </p>
      </header>

      <div className="mb-6">
        <NetworkGuideBanner contextLabel="工程工具板块说明" />
      </div>

      <ToolsHub />
    </main>
  );
}
