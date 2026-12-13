'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { openGlobalSearch } from '@/components/layout/SearchDialog';

const QUICK_INTENTS = [
  '出海加速',
  'AI工具',
  'IPLC专线',
  'TikTok直播带宽',
  'Shopify独立站',
  'Netflix错误代码',
  'Google账号验证',
  '美区Apple ID',
];

export function SearchTriggerBar({
  articleCount = 162,
  topicCount = 9,
}: {
  articleCount?: number;
  topicCount?: number;
}) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    openGlobalSearch(query.trim() || undefined);
  };

  return (
    <section
      aria-labelledby="portal-search-heading"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="h-4 w-1 rounded-full bg-[#0F766E]" aria-hidden="true" />
          <h2 id="portal-search-heading" className="m-0 text-sm font-bold text-[#151C2C]">
            全站知识检索
          </h2>
        </div>
        <span className="text-xs text-[#64748B] tabular-nums">
          已索引：{articleCount} 篇技术教程 · {topicCount} 大专题 · 6 款工程工具
        </span>
      </div>

      <form onSubmit={handleSubmit} className="mt-3 flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#64748B]"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索出海加速、SD-WAN、AI工具、Netflix 报错或 Google/Apple ID 排查…"
            aria-label="全站知识检索关键词"
            className="w-full rounded-lg border border-slate-200 bg-[#F8FAFC] py-2.5 pr-3 pl-9 text-sm text-[#151C2C] placeholder:text-[#94A3B8] focus:border-[#0E7490] focus:bg-white focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#134E5E] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#0D3C49]"
        >
          <Search className="h-3.5 w-3.5" aria-hidden="true" />
          <span>站内搜索</span>
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <span className="text-xs text-[#64748B]">快捷检索：</span>
        {QUICK_INTENTS.map((tag) => (
          <button
            key={tag}
            type="button"
            onClick={() => openGlobalSearch(tag)}
            className="rounded-md border border-slate-200 bg-[#F8FAFC] px-2.5 py-0.5 text-xs font-medium text-[#334155] transition-colors hover:border-[#0E7490] hover:bg-[#EAF4F6] hover:text-[#0E7490]"
          >
            {tag}
          </button>
        ))}
      </div>
    </section>
  );
}
