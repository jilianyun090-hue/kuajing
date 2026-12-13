import Link from 'next/link';
import { CATEGORIES, TOPICS } from '@/lib/taxonomy';

export default function NotFound() {
  return (
    <main id="main-content" className="mx-auto max-w-5xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-slate-200/80 bg-white/95 p-8 shadow-[0_8px_30px_-8px_rgba(21,28,44,0.08)] sm:p-12">
        <p className="text-xs font-semibold tracking-wider text-[#C49B57]">
          页面未找到
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-[#151C2C] sm:text-4xl">
          未找到您访问的技术文档或专题页面
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#64748B]">
          该页面可能已归档或迁移至标准化栏目路径。GlobalOps 出海技术志采用“一意图一主 URL”架构，您可以通过下方栏目入口或专题快速定位所需内容。
        </p>

        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full bg-[#163BCE] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#112EA6]"
          >
            返回首页
          </Link>
          <Link
            href="/tools/"
            className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-2.5 text-sm font-medium text-[#151C2C] transition-colors hover:border-[#163BCE] hover:bg-[#EDF1F8]"
          >
            打开工程计算工具
          </Link>
        </div>

        <div className="mt-10 grid gap-6 border-t border-slate-200/80 pt-8 sm:grid-cols-2">
          <div>
            <h2 className="text-sm font-semibold tracking-wide text-[#151C2C] uppercase">核心频道</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {Object.values(CATEGORIES).map((cat) => (
                <li key={cat.slug}>
                  <Link href={cat.href} className="text-[#163BCE] hover:underline">
                    {cat.name} ({cat.href})
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-sm font-semibold tracking-wide text-[#151C2C] uppercase">热门专题</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {TOPICS.slice(0, 6).map((topic) => (
                <li key={topic.slug}>
                  <Link href={topic.href} className="text-[#163BCE] hover:underline">
                    {topic.shortTitle}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </main>
  );
}
