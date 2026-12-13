'use client';

import React, { useEffect, useState } from 'react';
import {
  Bot,
  Building2,
  CheckSquare,
  HardDriveDownload,
  LayoutGrid,
  type LucideIcon,
  Maximize2,
  Radio,
  Sliders,
} from 'lucide-react';
import { BandwidthCalculator } from './BandwidthCalculator';
import { BitrateCalculator } from './BitrateCalculator';
import { TransferTimeCalculator } from './TransferTimeCalculator';
import { NetworkCostCalculator } from './NetworkCostCalculator';
import { AiCostCalculator } from './AiCostCalculator';
import { SiteChecklist } from './SiteChecklist';

export type ToolAnchorId =
  | 'bandwidth'
  | 'bitrate'
  | 'transfer'
  | 'network-cost'
  | 'ai-cost'
  | 'site-checklist';

interface ToolMeta {
  id: ToolAnchorId;
  title: string;
  subtitle: string;
  categoryLabel: string;
  icon: LucideIcon;
}

const TOOL_CATALOG: ToolMeta[] = [
  {
    id: 'bandwidth',
    title: '直播带宽与流量计算器',
    subtitle: '上行冗余、单场/月度流量与双路备用建议',
    categoryLabel: '直播推流',
    icon: Radio,
  },
  {
    id: 'bitrate',
    title: '直播编码码率推荐计算器',
    subtitle: '平台画幅、动态复杂度与 OBS 参数复制',
    categoryLabel: '视频编码',
    icon: Sliders,
  },
  {
    id: 'transfer',
    title: '跨境文件传输时间计算器',
    subtitle: 'TCP 拥塞折损估算与大文件分片建议',
    categoryLabel: '文件传输',
    icon: HardDriveDownload,
  },
  {
    id: 'network-cost',
    title: '企业出海网络成本结构估算器',
    subtitle: '结构化 TCO 拆分模板（非真实商业报价）',
    categoryLabel: '网络成本',
    icon: Building2,
  },
  {
    id: 'ai-cost',
    title: 'AI 团队订阅与 API 成本估算器',
    subtitle: '席位订阅 vs Token 按量混合成本实时对比',
    categoryLabel: 'AI 预算',
    icon: Bot,
  },
  {
    id: 'site-checklist',
    title: '独立站性能与 SEO/GEO 检查清单',
    subtitle: '工程自检项 · 本地缓存 · MD/JSON 导出',
    categoryLabel: '独立站巡检',
    icon: CheckSquare,
  },
];

function isValidToolId(hashValue: string): hashValue is ToolAnchorId {
  return TOOL_CATALOG.some((item) => item.id === hashValue);
}

export function ToolsHub() {
  const [activeId, setActiveId] = useState<ToolAnchorId>('bandwidth');
  const [viewMode, setViewMode] = useState<'all' | 'focus'>('all');

  useEffect(() => {
    const syncHash = () => {
      const clean = window.location.hash.replace(/^#/, '');
      if (isValidToolId(clean)) {
        setActiveId(clean);
      }
    };
    syncHash();
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  const handleSelectTool = (id: ToolAnchorId) => {
    setActiveId(id);
    if (viewMode === 'all') {
      const target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  };

  const renderTool = (id: ToolAnchorId) => {
    switch (id) {
      case 'bandwidth':
        return <BandwidthCalculator />;
      case 'bitrate':
        return <BitrateCalculator />;
      case 'transfer':
        return <TransferTimeCalculator />;
      case 'network-cost':
        return <NetworkCostCalculator />;
      case 'ai-cost':
        return <AiCostCalculator />;
      case 'site-checklist':
        return <SiteChecklist />;
    }
  };

  const visibleCatalog =
    viewMode === 'all' ? TOOL_CATALOG : TOOL_CATALOG.filter((item) => item.id === activeId);

  return (
    <div className="space-y-8 bg-[#F9FAFC] text-[#151C2C]">
      {/* Control Bar & Anchor Directory */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-[0_4px_20px_-6px_rgba(21,28,44,0.06)]">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 bg-[#EDF1F8] px-5 py-4 sm:px-6">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#163BCE]">
              实用工程工具集 · 出海效率助手
            </p>
            <p className="mt-0.5 text-sm font-bold text-[#151C2C]">
              透明公式工程计算器与独立站自检矩阵
            </p>
          </div>

          <div
            role="group"
            aria-label="工具视图模式切换"
            className="flex items-center gap-1.5 rounded-full border border-slate-200/80 bg-white p-1"
          >
            <button
              type="button"
              aria-pressed={viewMode === 'all'}
              onClick={() => setViewMode('all')}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#163BCE] ${
                viewMode === 'all'
                  ? 'bg-[#163BCE] text-white'
                  : 'text-[#151C2C] hover:bg-[#EDF1F8]'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              全部展开直达
            </button>
            <button
              type="button"
              aria-pressed={viewMode === 'focus'}
              onClick={() => setViewMode('focus')}
              className={`inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#163BCE] ${
                viewMode === 'focus'
                  ? 'bg-[#163BCE] text-white'
                  : 'text-[#151C2C] hover:bg-[#EDF1F8]'
              }`}
            >
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
              单工具专注切换
            </button>
          </div>
        </div>

        {/* Anchor Navigation Grid */}
        <nav
          aria-label="计算工具锚点导航"
          className="grid grid-cols-1 gap-3.5 bg-[#F9FAFC]/60 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3"
        >
          {TOOL_CATALOG.map((tool) => {
            const Icon = tool.icon;
            const isActive = activeId === tool.id;
            return (
              <a
                key={tool.id}
                href={`#${tool.id}`}
                onClick={(e) => {
                  if (viewMode === 'focus') {
                    e.preventDefault();
                    window.history.replaceState(null, '', `#${tool.id}`);
                  }
                  handleSelectTool(tool.id);
                }}
                aria-current={isActive ? 'true' : undefined}
                className={`group flex min-h-20 items-start gap-3.5 rounded-2xl border p-4 shadow-[0_4px_20px_-6px_rgba(21,28,44,0.06)] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163BCE] ${
                  isActive
                    ? 'border-[#163BCE]/50 bg-[#EDF1F8] text-[#151C2C]'
                    : 'border-slate-200/80 bg-white text-[#151C2C] hover:border-[#163BCE]/40 hover:bg-[#F9FAFC]'
                }`}
              >
                <span
                  className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                    isActive
                      ? 'border-[#163BCE] bg-[#163BCE] text-white'
                      : 'border-slate-200/80 bg-[#F9FAFC] text-[#163BCE] group-hover:border-[#163BCE]/40'
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#163BCE]">
                      {tool.categoryLabel}
                    </span>
                    {isActive && (
                      <span className="rounded-full bg-[#C49B57]/20 px-2 py-0.5 text-[10px] font-bold text-[#151C2C]">
                        已选中
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm font-bold text-[#151C2C] group-hover:text-[#163BCE]">
                    {tool.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#64748B]">{tool.subtitle}</p>
                </div>
              </a>
            );
          })}
        </nav>
      </div>

      {/* Tool Panels */}
      <div className="space-y-8">
        {visibleCatalog.map((tool) => {
          const isHighlighted = activeId === tool.id;
          return (
            <div
              key={tool.id}
              className={`scroll-mt-24 rounded-2xl transition-shadow ${
                isHighlighted && viewMode === 'all'
                  ? 'ring-2 ring-[#163BCE]/70 ring-offset-2 ring-offset-[#F9FAFC]'
                  : ''
              }`}
            >
              {renderTool(tool.id)}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default ToolsHub;
