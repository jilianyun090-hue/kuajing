'use client';

import React, { useEffect, useId, useMemo, useState } from 'react';
import { CheckSquare, Download, FileCode2, RotateCcw } from 'lucide-react';

type DimensionKey = 'ttfb_cdn' | 'cwv_media' | 'seo_tech' | 'geo_evidence';

interface ChecklistItem {
  id: string;
  dimension: DimensionKey;
  title: string;
  criteria: string;
}

const DIMENSIONS: Array<{ key: DimensionKey; label: string; shortLabel: string }> = [
  { key: 'ttfb_cdn', label: 'TTFB 与边缘 CDN', shortLabel: 'TTFB / CDN' },
  { key: 'cwv_media', label: '媒体与 Core Web Vitals', shortLabel: 'CWV 性能' },
  { key: 'seo_tech', label: '百度 / Bing 技术 SEO', shortLabel: '技术 SEO' },
  { key: 'geo_evidence', label: 'GEO 可引用结构化与来源核验', shortLabel: 'GEO / 核验' },
];

const CHECKLIST_ITEMS: ChecklistItem[] = [
  // Dimension: TTFB & Edge CDN
  {
    id: 'cdn-1',
    dimension: 'ttfb_cdn',
    title: '目标市场核心节点 TTFB < 200ms',
    criteria: '通过合成拨测核验北美/欧洲/东南亚主流入口的首字节响应耗时',
  },
  {
    id: 'cdn-2',
    dimension: 'ttfb_cdn',
    title: '边缘 CDN 缓存命中率 (Cache Hit Ratio) ≥ 85%',
    criteria: '静态页面与媒体资产通过规范 Cache-Control 与 Vary 头实现边缘就近命中',
  },
  {
    id: 'cdn-3',
    dimension: 'ttfb_cdn',
    title: '启用 HTTP/2 与 HTTP/3 (QUIC) 协议协商',
    criteria: '降低跨洋高 RTT 环境下的连接建立与队头阻塞延迟',
  },
  {
    id: 'cdn-4',
    dimension: 'ttfb_cdn',
    title: 'TLS 1.3 握手优化与非必要跳转消除',
    criteria: '根域名与 www、HTTP 至 HTTPS 统一单跳 301/308，开启 HSTS',
  },
  {
    id: 'cdn-5',
    dimension: 'ttfb_cdn',
    title: '文本资产全量启用 Brotli / Gzip 压缩',
    criteria: '确保 HTML、CSS、JS、SVG、JSON 均以压缩传输并正确携带 Content-Encoding',
  },
  {
    id: 'cdn-6',
    dimension: 'ttfb_cdn',
    title: '动静分离与 stale-while-revalidate 策略',
    criteria: '购物篮/结账接口绕过边缘缓存，目录与商品详情配置可控回源刷新窗口',
  },

  // Dimension: Media & Core Web Vitals
  {
    id: 'cwv-1',
    dimension: 'cwv_media',
    title: 'LCP (最大内容绘制) < 2.5s',
    criteria: '首屏 Hero 图像禁止 loading="lazy"，显式设置 fetchpriority="high"',
  },
  {
    id: 'cwv-2',
    dimension: 'cwv_media',
    title: 'CLS (累积布局偏移) < 0.1',
    criteria: '所有图片、视频与动态横幅均显式声明 width/height 或 CSS aspect-ratio',
  },
  {
    id: 'cwv-3',
    dimension: 'cwv_media',
    title: 'INP (交互响应) < 200ms',
    criteria: '拆分主线程长任务，客服聊天窗与第三方营销像素采用延迟或空闲加载',
  },
  {
    id: 'cwv-4',
    dimension: 'cwv_media',
    title: 'AVIF / WebP 现代图像与响应式 srcset',
    criteria: '依据终端视口尺寸按需下发裁切分辨率，避免移动端加载桌面 4K 原图',
  },
  {
    id: 'cwv-5',
    dimension: 'cwv_media',
    title: 'Web 字体加载策略优化 (font-display: swap)',
    criteria: '仅预加载首屏核心字重子集，防止 FOIT 导致首屏文本长时间不可见',
  },
  {
    id: 'cwv-6',
    dimension: 'cwv_media',
    title: '清理阻塞渲染的同步脚本与冗余样式',
    criteria: '内联首屏关键 CSS 或启用构建时树摇，移除未使用的遗留插件脚本',
  },

  // Dimension: Baidu / Bing Technical SEO
  {
    id: 'seo-1',
    dimension: 'seo_tech',
    title: '独立 TDK、单一 H1 与自引用 Canonical',
    criteria: '每条 URL 具备唯一 title/description、语义化 H1 层级与规范 canonical 指向',
  },
  {
    id: 'seo-2',
    dimension: 'seo_tech',
    title: '静态 HTML 输出核心正文与内部链接',
    criteria: '确保搜索引擎爬虫在不执行复杂客户端 JS 时仍能读取完整正文与锚文本',
  },
  {
    id: 'seo-3',
    dimension: 'seo_tech',
    title: '规范生成 sitemap.xml 与 robots.txt',
    criteria: '站点地图仅包含返回 200 且可索引的规范 URL，正确声明 Sitemap 路径',
  },
  {
    id: 'seo-4',
    dimension: 'seo_tech',
    title: '完成 Bing Webmaster Tools 与 IndexNow 主动推送',
    criteria: '新发布或实质更新页面通过 IndexNow Key 自动通知 Bing 等支持引擎',
  },
  {
    id: 'seo-5',
    dimension: 'seo_tech',
    title: '百度站长资源验证与合规提交接口检查',
    criteria: '核对 HTTPS 认证、死链清理、404 状态码真实返回及移动适配标识',
  },
  {
    id: 'seo-6',
    dimension: 'seo_tech',
    title: '多语种站点 hreflang 与 x-default 双向映射',
    criteria: '确保英文、中文及其他区域子站互指对称且不存在指向 404/重定向的 hreflang',
  },

  // Dimension: GEO Structured Data & Verification
  {
    id: 'geo-1',
    dimension: 'geo_evidence',
    title: '关键页面首段提供可独立引用的直接答案 (Direct Answer)',
    criteria: '用 2–4 句事实陈述直接回答核心问题，便于 AI 搜索引擎精确摘录',
  },
  {
    id: 'geo-2',
    dimension: 'geo_evidence',
    title: '部署有效 JSON-LD 结构化数据',
    criteria: '覆盖 Organization、BreadcrumbList、Article 及适用页面的 FAQPage Schema',
  },
  {
    id: 'geo-3',
    dimension: 'geo_evidence',
    title: '参数、单位与适用前提条件显式标注',
    criteria: '明确写清 Mbps/MB/s、十进制/二进制换算、区域资格或系统版本约束',
  },
  {
    id: 'geo-4',
    dimension: 'geo_evidence',
    title: '外部事实引用标注一级官方来源与真实核验日期',
    criteria: '所有政策、配额与技术规范附带发布机构链接及实际核验日期 (verifiedAt)',
  },
  {
    id: 'geo-5',
    dimension: 'geo_evidence',
    title: '严格控制 dateModified 更新纪律',
    criteria: '仅在内容发生实质技术修订时更新修改时间戳，禁止脚本批量刷假日期',
  },
  {
    id: 'geo-6',
    dimension: 'geo_evidence',
    title: '内容与合规边界检查（零虚构、零绝对化承诺）',
    criteria: '确认无虚构截图/测试成绩/价格排行，无绕过风控或平台验证的违规指引',
  },
];

const STORAGE_KEY = 'globalops_site_checklist_v2';

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function SiteChecklist() {
  const uid = useId();
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = useState<boolean>(false);
  const [filterDim, setFilterDim] = useState<'all' | DimensionKey | 'pending'>('all');
  const [statusMessage, setStatusMessage] = useState<string>('');

  // Load persisted state safely after mount
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as unknown;
        if (parsed && typeof parsed === 'object') {
          setCheckedMap(parsed as Record<string, boolean>);
        }
      }
    } catch {
      // Ignore storage read errors in restricted environments
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persist updates
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(checkedMap));
    } catch {
      // Ignore quota / privacy mode errors
    }
  }, [checkedMap, hydrated]);

  const stats = useMemo(() => {
    const total = CHECKLIST_ITEMS.length;
    const completed = CHECKLIST_ITEMS.filter((item) => Boolean(checkedMap[item.id])).length;
    const overallPct = total > 0 ? Math.round((completed / total) * 100) : 0;

    const byDimension = DIMENSIONS.map((dim) => {
      const items = CHECKLIST_ITEMS.filter((i) => i.dimension === dim.key);
      const done = items.filter((i) => Boolean(checkedMap[i.id])).length;
      const pct = items.length > 0 ? Math.round((done / items.length) * 100) : 0;
      return {
        ...dim,
        total: items.length,
        done,
        pct,
      };
    });

    return { total, completed, overallPct, byDimension };
  }, [checkedMap]);

  const visibleItems = useMemo(() => {
    if (filterDim === 'all') return CHECKLIST_ITEMS;
    if (filterDim === 'pending') return CHECKLIST_ITEMS.filter((item) => !checkedMap[item.id]);
    return CHECKLIST_ITEMS.filter((item) => item.dimension === filterDim);
  }, [filterDim, checkedMap]);

  const toggleItem = (id: string) => {
    setCheckedMap((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleReset = () => {
    setCheckedMap({});
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setStatusMessage('已清空全部检查项勾选状态');
  };

  const handleExportMarkdown = () => {
    const dateStr = new Date().toISOString().slice(0, 10);
    const lines: string[] = [
      `# GlobalOps 独立站性能与 SEO/GEO 工程巡检报告`,
      ``,
      `- 导出日期: ${dateStr}`,
      `- 总体完成度: ${stats.completed}/${stats.total} (${stats.overallPct}%)`,
      ``,
      `## 各维度汇总`,
      ...stats.byDimension.map((d) => `- ${d.label}: ${d.done}/${d.total} (${d.pct}%)`),
      ``,
      `## 检查明细`,
    ];

    for (const dim of DIMENSIONS) {
      lines.push(``, `### ${dim.label}`);
      const items = CHECKLIST_ITEMS.filter((i) => i.dimension === dim.key);
      for (const item of items) {
        const mark = checkedMap[item.id] ? 'x' : ' ';
        lines.push(`- [${mark}] **${item.title}** — ${item.criteria}`);
      }
    }

    triggerDownload(`globalops-site-checklist-${dateStr}.md`, lines.join('\n'), 'text/markdown;charset=utf-8');
    setStatusMessage('已导出 Markdown 巡检报告文件');
  };

  const handleExportJson = () => {
    const dateStr = new Date().toISOString().slice(0, 10);
    const payload = {
      schema: 'globalops-site-checklist/v2',
      exportedAt: new Date().toISOString(),
      summary: {
        completed: stats.completed,
        total: stats.total,
        percentage: stats.overallPct,
        dimensions: stats.byDimension.map((d) => ({
          key: d.key,
          label: d.label,
          done: d.done,
          total: d.total,
          percentage: d.pct,
        })),
      },
      items: CHECKLIST_ITEMS.map((item) => ({
        id: item.id,
        dimension: item.dimension,
        title: item.title,
        criteria: item.criteria,
        checked: Boolean(checkedMap[item.id]),
      })),
    };

    triggerDownload(
      `globalops-site-checklist-${dateStr}.json`,
      JSON.stringify(payload, null, 2),
      'application/json;charset=utf-8'
    );
    setStatusMessage('已导出 JSON 巡检报告文件');
  };

  return (
    <section
      id="site-checklist"
      aria-labelledby={`${uid}-heading`}
      className="scroll-mt-24 overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F9FAFC] text-[#151C2C] shadow-[0_4px_20px_-6px_rgba(21,28,44,0.06)]"
    >
      {/* Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 bg-[#EDF1F8] px-5 py-4 sm:px-6">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#163BCE]/30 bg-[#163BCE] text-white">
            <CheckSquare className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#163BCE]">
              独立站性能与 SEO/GEO 巡检
            </p>
            <h2 id={`${uid}-heading`} className="text-lg font-bold tracking-tight text-[#151C2C] sm:text-xl">
              独立站性能与 SEO/GEO 检查清单
            </h2>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportMarkdown}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-[#163BCE] bg-[#163BCE] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#122FA8] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163BCE]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            导出 Markdown 报告
          </button>
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-4 py-2 text-xs font-semibold text-[#151C2C] transition-colors hover:border-[#163BCE] hover:text-[#163BCE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163BCE]"
          >
            <FileCode2 className="h-3.5 w-3.5" aria-hidden="true" />
            导出 JSON
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-slate-200/80 bg-white px-3.5 py-2 text-xs font-semibold text-[#64748B] transition-colors hover:border-[#151C2C] hover:text-[#151C2C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163BCE]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            重置
          </button>
        </div>
      </div>

      {/* Progress Overview Grid */}
      <div className="border-b border-slate-200/80 bg-white p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-[#64748B]">总体自检进度（自动保存至本地浏览器）</p>
            <p className="mt-0.5 text-2xl font-bold text-[#151C2C] tabular-nums">
              {stats.completed} / {stats.total}{' '}
              <span className="text-base font-semibold text-[#163BCE]">({stats.overallPct}%)</span>
            </p>
          </div>
          <div className="w-full sm:w-64">
            <div
              role="progressbar"
              aria-label="总体独立站检查清单完成度"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={stats.overallPct}
              className="h-2.5 w-full overflow-hidden rounded-full border border-slate-200/80 bg-[#EDF1F8]"
            >
              <div
                className="h-full rounded-full bg-[#163BCE] transition-all duration-300"
                style={{ width: `${stats.overallPct}%` }}
              />
            </div>
          </div>
        </div>

        {/* 4 Dimension Progress Bars */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.byDimension.map((dim) => (
            <div key={dim.key} className="rounded-xl border border-slate-200/80 bg-[#F9FAFC] p-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#151C2C]">{dim.shortLabel}</span>
                <span className="font-mono font-bold text-[#163BCE] tabular-nums">
                  {dim.done}/{dim.total} ({dim.pct}%)
                </span>
              </div>
              <div
                role="progressbar"
                aria-label={`${dim.label} 完成度`}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={dim.pct}
                className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EDF1F8]"
              >
                <div
                  className="h-full rounded-full bg-[#163BCE] transition-all duration-300"
                  style={{ width: `${dim.pct}%` }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="按检查维度筛选">
          {[
            { key: 'all' as const, label: `全部 (${stats.total})` },
            ...stats.byDimension.map((d) => ({
              key: d.key,
              label: `${d.shortLabel} (${d.done}/${d.total})`,
            })),
            { key: 'pending' as const, label: `仅看未完成 (${stats.total - stats.completed})` },
          ].map((tab) => {
            const active = filterDim === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                aria-pressed={active}
                onClick={() => setFilterDim(tab.key)}
                className={`min-h-10 rounded-full border px-3.5 py-1.5 text-xs font-semibold tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163BCE] ${
                  active
                    ? 'border-[#163BCE] bg-[#163BCE] text-white'
                    : 'border-slate-200/80 bg-[#F9FAFC] text-[#151C2C] hover:border-[#163BCE]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Checklist Items */}
      <div className="divide-y divide-slate-200/70 bg-[#F9FAFC]">
        {visibleItems.length === 0 ? (
          <div className="p-8 text-center text-sm text-[#64748B]">
            当前筛选视图下所有检查项均已完成。
          </div>
        ) : (
          visibleItems.map((item) => {
            const inputId = `${uid}-chk-${item.id}`;
            const checked = Boolean(checkedMap[item.id]);
            const dimMeta = DIMENSIONS.find((d) => d.key === item.dimension);
            return (
              <div
                key={item.id}
                className={`flex items-start gap-3.5 px-5 py-3.5 transition-colors sm:px-6 ${
                  checked ? 'bg-[#EDF1F8]/65' : 'bg-white hover:bg-[#F9FAFC]'
                }`}
              >
                <input
                  id={inputId}
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleItem(item.id)}
                  className="mt-1 h-5 w-5 shrink-0 cursor-pointer rounded accent-[#163BCE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163BCE]"
                />
                <label htmlFor={inputId} className="flex-1 cursor-pointer">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#EDF1F8] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#163BCE]">
                      {dimMeta?.shortLabel}
                    </span>
                    <span
                      className={`text-sm font-bold ${
                        checked ? 'text-[#64748B] line-through' : 'text-[#151C2C]'
                      }`}
                    >
                      {item.title}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#64748B]">{item.criteria}</p>
                </label>
              </div>
            );
          })
        )}
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        {statusMessage}
      </div>
    </section>
  );
}

export default SiteChecklist;
