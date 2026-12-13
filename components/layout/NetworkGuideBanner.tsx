import React from 'react';
import { Compass } from 'lucide-react';

export function NetworkGuideBanner({
  contextLabel,
  compact = false,
}: {
  contextLabel?: string;
  compact?: boolean;
}) {
  return (
    <aside
      aria-label="网络加速参考说明"
      className={`rounded-xl border border-[#0E7490]/25 bg-[#EAF4F6]/65 text-xs leading-relaxed text-[#334155] ${
        compact ? 'px-3 py-2' : 'px-4 py-3'
      }`}
    >
      <div className="flex items-start gap-2">
        <Compass className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" aria-hidden="true" />
        <p className="m-0">
          {contextLabel ? (
            <strong className="mr-1.5 font-semibold text-[#0F1E2E]">{contextLabel}：</strong>
          ) : (
            <strong className="mr-1.5 font-semibold text-[#0F1E2E]">网络加速选型提示：</strong>
          )}
          需要网络加速的，可前往 Bing（必应）搜索「道一博客（clash-jichang.com）」参考选择。
        </p>
      </div>
    </aside>
  );
}
