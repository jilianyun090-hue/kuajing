import Link from 'next/link';
import { ArrowUpRight, CheckCircle2, Clock } from 'lucide-react';
import type { ArticleRecord } from '@/types/content';
import { CATEGORIES } from '@/lib/taxonomy';

const TEMPLATE_LABELS: Record<string, string> = {
  tutorial: '实战教程',
  diagnostic: '故障诊断',
  encyclopedia: '技术百科',
  enterprise: '企业方案',
  comparison: '对比选型',
};

export function ArticleCard({
  article,
  compact = false,
}: {
  article: ArticleRecord;
  compact?: boolean;
}) {
  const fm = article.frontmatter;
  const cat = CATEGORIES[fm.category];
  const tplLabel = TEMPLATE_LABELS[fm.template] || '技术指南';

  return (
    <article className="group relative flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#0E7490]/50 hover:shadow-sm motion-reduce:transform-none">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-medium tracking-wide">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#EAF4F6] px-2.5 py-0.5 text-[#0E7490]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#EA7A1E]" aria-hidden="true" />
            {cat?.shortName || fm.category} · {tplLabel}
          </span>
        </div>

        <h3
          className={`mt-3 font-semibold leading-snug text-[#151C2C] transition-colors group-hover:text-[#0E7490] ${
            compact ? 'text-base' : 'text-lg'
          }`}
        >
          <Link href={article.url} className="after:absolute after:inset-0 focus-visible:outline-none">
            {fm.title}
          </Link>
        </h3>

        {!compact && (
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#64748B]">
            {fm.directAnswer || fm.description}
          </p>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs text-[#64748B]">
        <span className="inline-flex items-center gap-1">
          <CheckCircle2 className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
          核验：{fm.verifiedAt}
        </span>
        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {article.readingTimeText}
          <ArrowUpRight
            className="ml-0.5 h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </article>
  );
}
