'use client';

import { openGlobalSearch } from '@/components/layout/SearchDialog';

const HOT_KEYWORDS = [
  '收不到短信验证码',
  '此电话号码无法验证',
  'NW-2-5错误代码',
  '付款方式没有无',
  'TikTok黑屏异常',
  '无法连接App Store',
  'Error 1020报错',
  '企业出海加速',
  '全球CDN加速',
];

export function KeywordChipGrid() {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="mb-3 flex items-center gap-2 border-b border-slate-100 pb-2.5">
        <span className="h-3.5 w-1 rounded-full bg-[#0E7490]" aria-hidden="true" />
        <h2 className="m-0 text-sm font-bold text-[#151C2C]">热门关键词</h2>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {HOT_KEYWORDS.map((kw) => (
          <button
            key={kw}
            type="button"
            onClick={() => openGlobalSearch(kw)}
            className="rounded-lg border border-slate-200 bg-[#F8FAFC] px-2.5 py-1 text-xs font-medium text-[#334155] transition-colors hover:border-[#0E7490] hover:bg-[#EAF4F6] hover:text-[#0E7490]"
          >
            {kw}
          </button>
        ))}
      </div>
    </section>
  );
}
