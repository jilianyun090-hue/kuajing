import React from 'react';
import Link from 'next/link';
import type { MDXRemoteProps } from 'next-mdx-remote/rsc';
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Info,
  ShieldCheck,
} from 'lucide-react';
import type { ArticleFAQ, ArticleParameter, ArticleSource } from '@/types/content';
import { slugifyHeading } from '@/lib/content';
import {
  COMMERCIAL_DISCLOSURE_TEXT,
  TROUBLESHOOT_DISCLOSURE_TEXT,
} from '@/lib/taxonomy';
import { TechDiagram } from '@/components/diagrams/TechDiagram';

function extractTextFromReactNode(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractTextFromReactNode).join('');
  }
  if (React.isValidElement<{ children?: React.ReactNode }>(node)) {
    return extractTextFromReactNode(node.props.children);
  }
  return '';
}

function sanitizeHref(rawHref?: string): string | null {
  if (!rawHref || typeof rawHref !== 'string') return null;
  const trimmed = rawHref.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function sanitizeImageSrc(rawSrc?: unknown): string | null {
  if (typeof rawSrc !== 'string') return null;
  const trimmed = rawSrc.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export interface DirectAnswerProps {
  title?: string;
  summary?: string;
  children?: React.ReactNode;
}

export function DirectAnswer({
  title = '直接答案与工程结论',
  summary,
  children,
}: DirectAnswerProps) {
  return (
    <section
      aria-label="直接答案"
      className="my-7 rounded-2xl border border-[#D6DFEE] border-l-4 border-l-[#163BCE] bg-[#EDF1F8]/65 p-5 shadow-xs sm:p-6"
    >
      <div className="mb-2.5 flex flex-wrap items-center gap-2.5">
        <span className="inline-flex items-center rounded-full border border-[#C49B57]/60 bg-[#C49B57]/15 px-3 py-0.5 text-[11px] font-semibold text-[#8A6627]">
          核心结论
        </span>
        {title && title !== '核心结论' ? (
          <span className="text-sm font-bold text-[#151C2C]">{title}</span>
        ) : null}
      </div>
      {summary ? (
        <p className="m-0 text-[15px] leading-relaxed text-[#151C2C]">{summary}</p>
      ) : null}
      {children ? (
        <div className="mt-2 text-[15px] leading-relaxed text-[#151C2C]">{children}</div>
      ) : null}
    </section>
  );
}

export interface PrerequisitesProps {
  title?: string;
  items?: string[];
}

export function Prerequisites({
  title = '适用条件与合规前提',
  items = [],
}: PrerequisitesProps) {
  const safeItems = Array.isArray(items)
    ? items.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    : [];

  if (safeItems.length === 0) return null;

  return (
    <section
      aria-label={title}
      className="my-7 rounded-2xl border border-[#D6DFEE] bg-white p-5 shadow-xs sm:p-6"
    >
      <div className="mb-3 flex items-center gap-2 border-b border-[#E2E8F0] pb-2.5">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#163BCE]" aria-hidden="true" />
        <h3 className="m-0 text-sm font-bold tracking-wide text-[#151C2C]">{title}</h3>
      </div>
      <ul className="m-0 grid gap-2 p-0 list-none">
        {safeItems.map((item, idx) => (
          <li key={`${idx}-${item.slice(0, 24)}`} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#151C2C]">
            <span
              aria-hidden="true"
              className="mt-1.5 inline-block h-2 w-2 shrink-0 rounded-full bg-[#163BCE]"
            />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export interface ParameterTableProps {
  title?: string;
  rows?: ArticleParameter[];
}

export function ParameterTable({
  title = '核心工程参数与核验基准',
  rows = [],
}: ParameterTableProps) {
  const safeRows = Array.isArray(rows)
    ? rows.filter(
        (r): r is ArticleParameter =>
          Boolean(r) && typeof r.name === 'string' && typeof r.value === 'string'
      )
    : [];

  if (safeRows.length === 0) return null;

  const captionId = `param-table-${slugifyHeading(title) || 'default'}`;

  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby={captionId}
      className="table-wrapper my-8 overflow-hidden rounded-2xl shadow-xs"
    >
      <table>
        <caption
          id={captionId}
          className="border-b border-[#D6DFEE] bg-[#F9FAFC] px-4 py-3 text-left text-sm font-bold text-[#151C2C]"
        >
          {title}
        </caption>
        <thead>
          <tr>
            <th scope="col">参数项</th>
            <th scope="col">参考基准 / 取值</th>
            <th scope="col">单位 / 协议</th>
            <th scope="col">工程说明</th>
          </tr>
        </thead>
        <tbody>
          {safeRows.map((row, idx) => (
            <tr key={`${row.name}-${idx}`}>
              <th scope="row" className="font-semibold text-[#151C2C] bg-white">
                {row.name}
              </th>
              <td className="font-mono text-[13px] font-semibold text-[#163BCE] tabular-nums">
                {row.value}
              </td>
              <td className="font-mono text-xs text-[#64748B]">
                {row.unit || '—'}
              </td>
              <td className="text-sm text-[#151C2C]/85 leading-relaxed">
                {row.note || '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface FaqBlockProps {
  title?: string;
  items?: ArticleFAQ[];
}

export function FaqBlock({
  title = '常见工程问题与合规解答（FAQ）',
  items = [],
}: FaqBlockProps) {
  const safeItems = Array.isArray(items)
    ? items.filter(
        (item): item is ArticleFAQ =>
          Boolean(item) && typeof item.question === 'string' && typeof item.answer === 'string'
      )
    : [];

  if (safeItems.length === 0) return null;

  return (
    <section aria-label={title} className="my-8 overflow-hidden rounded-2xl border border-[#D6DFEE] bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-[#D6DFEE] bg-[#EDF1F8]/70 px-5 py-3">
        <span className="text-sm font-bold text-[#163BCE]">
          常见问题解答
        </span>
        <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-[#64748B] tabular-nums">
          共 {safeItems.length} 项解答
        </span>
      </div>
      <div className="divide-y divide-[#E2E8F0]">
        {safeItems.map((item, idx) => (
          <article key={`${idx}-${item.question.slice(0, 24)}`} className="p-5 sm:p-6">
            <h3 className="m-0 flex items-start gap-3 text-base font-bold leading-snug text-[#151C2C]">
              <span className="mt-0.5 inline-flex shrink-0 rounded-full border border-[#163BCE]/30 bg-[#EDF1F8] px-2.5 py-0.5 text-[11px] font-semibold text-[#163BCE]">
                问
              </span>
              <span>{item.question}</span>
            </h3>
            <p className="mt-3 mb-0 pl-8 text-sm leading-relaxed text-[#151C2C]/85">
              {item.answer}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}

export interface SourceListProps {
  title?: string;
  sources?: ArticleSource[];
}

export function SourceList({
  title = '官方参考来源与核验记录',
  sources = [],
}: SourceListProps) {
  const safeSources = Array.isArray(sources)
    ? sources.filter(
        (s): s is ArticleSource =>
          Boolean(s) && typeof s.title === 'string' && typeof s.url === 'string'
      )
    : [];

  if (safeSources.length === 0) return null;

  return (
    <section aria-label={title} className="my-8 rounded-2xl border border-[#D6DFEE] bg-[#F9FAFC] p-5 shadow-xs sm:p-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#D6DFEE] pb-3">
        <h3 className="m-0 text-sm font-bold tracking-wide text-[#151C2C]">{title}</h3>
        <span className="rounded-full border border-[#E2E8F0] bg-white px-3 py-0.5 text-[11px] font-medium text-[#64748B]">
          已核验官方来源
        </span>
      </div>
      <ul className="m-0 grid gap-3 p-0 list-none">
        {safeSources.map((src, idx) => {
          const safeUrl = sanitizeHref(src.url);
          return (
            <li
              key={`${idx}-${src.title}`}
              className="flex flex-col gap-1 border-b border-[#E2E8F0] pb-3 last:border-b-0 last:pb-0"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-block h-1.5 w-1.5 shrink-0 rounded-full bg-[#163BCE]" aria-hidden="true" />
                  {safeUrl ? (
                    <a
                      href={safeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm font-semibold text-[#163BCE] hover:text-[#102DA0] underline decoration-[#163BCE]/35 underline-offset-4"
                    >
                      <span>{src.title}</span>
                      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="text-sm font-semibold text-[#151C2C]">{src.title}</span>
                  )}
                </div>
                <span className="text-xs text-[#64748B] tabular-nums">
                  {src.publisher} · 核验于 {src.verifiedAt}
                </span>
              </div>
              {src.summary ? (
                <p className="m-0 pl-3.5 text-xs leading-relaxed text-[#64748B]">{src.summary}</p>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export interface CalloutProps {
  type?: 'info' | 'warning' | 'compliance';
  title?: string;
  children?: React.ReactNode;
}

export function Callout({
  type = 'info',
  title,
  children,
}: CalloutProps) {
  const styles = {
    info: {
      wrapper: 'border-[#D6DFEE] border-l-4 border-l-[#163BCE] bg-[#EDF1F8]/55',
      badge: 'text-[#163BCE]',
      defaultTitle: '工程提示',
      Icon: Info,
    },
    warning: {
      wrapper: 'border-[#C49B57]/50 border-l-4 border-l-[#C49B57] bg-[#FBF7EE]',
      badge: 'text-[#8A6627]',
      defaultTitle: '注意事项',
      Icon: AlertTriangle,
    },
    compliance: {
      wrapper: 'border-[#151C2C]/30 border-l-4 border-l-[#151C2C] bg-white',
      badge: 'text-[#151C2C]',
      defaultTitle: '合规边界说明',
      Icon: ShieldCheck,
    },
  } as const;

  const config = styles[type] ?? styles.info;
  const Icon = config.Icon;

  return (
    <aside
      aria-label={title || config.defaultTitle}
      className={`my-6 rounded-2xl border p-4 shadow-xs sm:p-5 ${config.wrapper}`}
    >
      <div className="mb-1.5 flex items-center gap-2">
        <Icon className={`h-4 w-4 shrink-0 ${config.badge}`} aria-hidden="true" />
        <span className={`text-sm font-bold ${config.badge}`}>
          {title || config.defaultTitle}
        </span>
      </div>
      <div className="text-sm leading-relaxed text-[#151C2C]/90 [&>p]:m-0 [&>p+p]:mt-2">
        {children}
      </div>
    </aside>
  );
}

export function CommercialDisclosure({
  variant = 'network',
}: {
  variant?: 'network' | 'troubleshoot';
}) {
  const text =
    variant === 'troubleshoot' ? TROUBLESHOOT_DISCLOSURE_TEXT : COMMERCIAL_DISCLOSURE_TEXT;
  return (
    <aside
      aria-label="网络加速检索指引"
      className="my-7 rounded-xl border border-[#0E7490]/25 bg-[#EAF4F6]/65 px-4 py-3.5 text-xs leading-relaxed text-[#334155] shadow-2xs"
    >
      <span className="mr-2 font-semibold text-[#0F1E2E]">网络加速参考说明：</span>
      <span>{text}</span>
    </aside>
  );
}

type AnchorProps = React.ComponentPropsWithoutRef<'a'>;
type HeadingProps = React.ComponentPropsWithoutRef<'h2'>;
type TableProps = React.ComponentPropsWithoutRef<'table'>;
type PreProps = React.ComponentPropsWithoutRef<'pre'>;
type CodeProps = React.ComponentPropsWithoutRef<'code'>;
type BlockquoteProps = React.ComponentPropsWithoutRef<'blockquote'>;
type ImgProps = React.ComponentPropsWithoutRef<'img'>;

function MdxH2({ children, id, className = '', ...rest }: HeadingProps) {
  const computedId = id || slugifyHeading(extractTextFromReactNode(children)) || undefined;
  return (
    <h2
      id={computedId}
      tabIndex={-1}
      className={`mt-11 mb-4 scroll-mt-24 border-b border-[#D6DFEE] pb-2 text-xl font-bold tracking-tight text-[#151C2C] sm:text-2xl ${className}`}
      {...rest}
    >
      {children}
    </h2>
  );
}

function MdxH3({ children, id, className = '', ...rest }: HeadingProps) {
  const computedId = id || slugifyHeading(extractTextFromReactNode(children)) || undefined;
  return (
    <h3
      id={computedId}
      tabIndex={-1}
      className={`mt-8 mb-3 scroll-mt-24 text-lg font-bold tracking-tight text-[#151C2C] ${className}`}
      {...rest}
    >
      {children}
    </h3>
  );
}

function MdxAnchor({ href, children, className = '', ...rest }: AnchorProps) {
  const safeHref = sanitizeHref(href);
  if (!safeHref) {
    return <span className="text-[#151C2C]">{children}</span>;
  }

  const isExternal = safeHref.startsWith('http://') || safeHref.startsWith('https://');
  if (isExternal) {
    return (
      <a
        href={safeHref}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-0.5 font-medium text-[#163BCE] underline decoration-[#163BCE]/35 underline-offset-4 hover:text-[#102DA0] ${className}`}
        {...rest}
      >
        <span>{children}</span>
        <ExternalLink className="inline h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      </a>
    );
  }

  return (
    <Link
      href={safeHref}
      className={`font-medium text-[#163BCE] underline decoration-[#163BCE]/35 underline-offset-4 hover:text-[#102DA0] ${className}`}
      {...rest}
    >
      {children}
    </Link>
  );
}

function MdxTable({ children, className = '', ...rest }: TableProps) {
  return (
    <div
      tabIndex={0}
      role="region"
      aria-label="技术对照数据表"
      className="table-wrapper my-7 overflow-hidden rounded-2xl shadow-xs"
    >
      <table className={`tabular-nums ${className}`} {...rest}>
        {children}
      </table>
    </div>
  );
}

function MdxPre({ children, className = '', ...rest }: PreProps) {
  return (
    <pre
      tabIndex={0}
      className={`my-6 overflow-x-auto rounded-2xl border border-[#151C2C] bg-[#151C2C] p-4 font-mono text-[13px] leading-relaxed text-[#F9FAFC] shadow-xs ${className}`}
      {...rest}
    >
      {children}
    </pre>
  );
}

function MdxCode({ children, className = '', ...rest }: CodeProps) {
  const isBlock = typeof className === 'string' && className.includes('language-');
  if (isBlock) {
    return (
      <code className={`font-mono text-[13px] ${className}`} {...rest}>
        {children}
      </code>
    );
  }
  return (
    <code
      className={`rounded-md border border-[#D6DFEE] bg-[#EDF1F8] px-1.5 py-0.5 font-mono text-[0.875em] text-[#151C2C] ${className}`}
      {...rest}
    >
      {children}
    </code>
  );
}

function MdxBlockquote({ children, className = '', ...rest }: BlockquoteProps) {
  return (
    <blockquote
      className={`my-6 rounded-2xl border border-[#D6DFEE] border-l-4 border-l-[#163BCE] bg-[#EDF1F8]/45 py-3.5 pr-4 pl-5 text-[15px] leading-relaxed text-[#151C2C]/90 ${className}`}
      {...rest}
    >
      {children}
    </blockquote>
  );
}

function MdxImg({ src, alt, className = '', ...rest }: ImgProps) {
  const safeSrc = sanitizeImageSrc(src);
  if (!safeSrc) return null;
  return (
    <img
      src={safeSrc}
      alt={typeof alt === 'string' ? alt : ''}
      loading="lazy"
      decoding="async"
      className={`my-6 h-auto max-w-full rounded-2xl border border-[#D6DFEE] bg-white shadow-xs ${className}`}
      {...rest}
    />
  );
}

export const mdxComponents: NonNullable<MDXRemoteProps['components']> = {
  DirectAnswer,
  Prerequisites,
  ParameterTable,
  FaqBlock,
  SourceList,
  Callout,
  TechDiagram,
  CommercialDisclosure,
  h2: MdxH2,
  h3: MdxH3,
  a: MdxAnchor,
  table: MdxTable,
  pre: MdxPre,
  code: MdxCode,
  blockquote: MdxBlockquote,
  img: MdxImg,
};
