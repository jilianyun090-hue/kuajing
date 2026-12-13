import React from 'react';
import Link from 'next/link';
import { PRIMARY_NAV_ITEMS, TOPICS } from '@/lib/taxonomy';

const FOOTER_TOOLS: Array<{ label: string; href: string }> = [
  { label: '直播上行带宽与流量计算器', href: '/tools/#bandwidth' },
  { label: 'OBS 推流码率与冗余测算', href: '/tools/#bitrate' },
  { label: '跨境文件传输耗时估算器', href: '/tools/#transfer' },
  { label: '企业网络（专线/SD-WAN）成本模型', href: '/tools/#network-cost' },
  { label: 'AI 团队订阅与 Token 成本计算器', href: '/tools/#ai-cost' },
  { label: '独立站性能与 SEO/GEO 检查清单', href: '/tools/#site-checklist' },
];

export function SiteFooter() {
  return (
    <footer className="site-footer border-t border-white/10 bg-[#0F1E2E] text-[#F9FAFC]">
      <div className="mx-auto max-w-[1400px] px-4 py-12 sm:px-5 lg:py-14">
        {/* Top Footer Columns */}
        <div className="grid grid-cols-1 gap-10 border-b border-white/10 pb-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Editorial Position */}
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <span
                aria-hidden="true"
                className="grid h-9 w-9 grid-cols-2 grid-rows-2 gap-0.5 rounded-lg border border-white/15 bg-[#162B40] p-1.5"
              >
                <span className="rounded-[2px] bg-[#14B8A6]" />
                <span className="rounded-[2px] bg-white/90" />
                <span className="rounded-[2px] bg-white/90" />
                <span className="rounded-[2px] bg-[#EA7A1E]" />
              </span>
              <div>
                <div className="text-base font-bold tracking-tight text-[#F9FAFC]">
                  GlobalOps 出海技术志
                </div>
                <div className="mt-0.5 text-[11px] text-[#94A3B8]">
                  出海网络加速 · AI工具 · 全球指南
                </div>
              </div>
            </div>

            <p className="mt-4 mb-0 max-w-sm text-sm leading-relaxed text-[#CBD5E1]">
              GlobalOps 出海技术志是一家独立跨境电商工具与企业出海网络技术媒体，专注跨境组网架构、独立站性能优化、AI 生产力工作流与官方账号安全合规指南。
            </p>

            <div className="mt-5 rounded-xl border border-white/10 bg-[#15293E] p-4 text-xs leading-relaxed text-[#93A8C1]">
              <div className="text-xs font-semibold text-[#FDBA74]">
                独立中立编辑原则
              </div>
              <p className="mt-1.5 mb-0">
                全站仅呈现可核验的工程参数、协议机制与官方来源，不提供商业评分排行、不虚构实测数据、不展示促销弹窗。
              </p>
            </div>
          </div>

          {/* 6 Primary Channels + Accounts Help */}
          <div className="lg:col-span-2">
            <h2 className="m-0 text-xs font-semibold tracking-wider text-[#5EEAD4]">
              核心栏目
            </h2>
            <ul className="mt-4 m-0 grid gap-2.5 p-0 list-none text-sm">
              {PRIMARY_NAV_ITEMS.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={item.href}
                    className="text-[#CBD5E1] no-underline transition-colors hover:text-white"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li className="border-t border-white/10 pt-2">
                <Link
                  href="/accounts/"
                  className="font-medium text-[#FDBA74] no-underline hover:text-white"
                >
                  账号帮助中心
                </Link>
              </li>
            </ul>
          </div>

          {/* 9 Core Topics */}
          <div className="lg:col-span-3">
            <h2 className="m-0 text-xs font-semibold tracking-wider text-[#5EEAD4]">
              热门专题
            </h2>
            <ul className="mt-4 m-0 grid gap-2 p-0 list-none text-sm">
              {TOPICS.map((topic) => (
                <li key={topic.slug}>
                  <Link
                    href={topic.href}
                    className="text-[#CBD5E1] no-underline transition-colors hover:text-white"
                  >
                    {topic.shortTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* 6 Engineering Tools + Governance */}
          <div className="lg:col-span-3">
            <h2 className="m-0 text-xs font-semibold tracking-wider text-[#5EEAD4]">
              计算工具
            </h2>
            <ul className="mt-4 m-0 grid gap-2 p-0 list-none text-sm">
              {FOOTER_TOOLS.map((tool) => (
                <li key={tool.href}>
                  <Link
                    href={tool.href}
                    className="inline-flex items-center gap-2 text-[#CBD5E1] no-underline transition-colors hover:text-white"
                  >
                    <span
                      aria-hidden="true"
                      className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#EA7A1E]"
                    />
                    <span>{tool.label}</span>
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-6 border-t border-white/10 pt-4">
              <h3 className="m-0 text-xs font-semibold tracking-wider text-[#5EEAD4]">
                治理与索引
              </h3>
              <ul className="mt-3 m-0 grid gap-2 p-0 list-none text-xs text-[#CBD5E1]">
                <li>
                  <Link href="/about/" className="text-[#CBD5E1] no-underline hover:text-white">
                    编辑规范与自动运营机制透明说明
                  </Link>
                </li>
                <li>
                  <Link href="/archive/" className="text-[#5EEAD4] no-underline hover:text-white">
                    全站文章 HTML 索引目录 (/archive/)
                  </Link>
                </li>
                <li className="flex flex-wrap items-center gap-2.5 text-[#94A3B8]">
                  <a
                    href="/sitemap.xml"
                    className="rounded-md bg-[#0F1523] px-2 py-0.5 font-mono text-[#CBD5E1] no-underline hover:text-white"
                  >
                    sitemap.xml
                  </a>
                  <a
                    href="/robots.txt"
                    className="rounded-md bg-[#0F1523] px-2 py-0.5 font-mono text-[#CBD5E1] no-underline hover:text-white"
                  >
                    robots.txt
                  </a>
                  <span className="text-[11px]">站点地图与爬虫协议公开声明</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Legal & Technical Status Bar */}
        <div className="mt-8 flex flex-col gap-3 text-xs text-[#94A3B8] sm:flex-row sm:items-center sm:justify-between">
          <p className="m-0">
            © {new Date().getFullYear()} GlobalOps 出海技术志 · 独立跨境电商与企业出海网络技术媒体
          </p>
          <p className="m-0 text-[11px]">
            全站内容经官方来源核验并静态预渲染输出
          </p>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;
