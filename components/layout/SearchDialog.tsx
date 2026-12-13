'use client';

import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUpRight, FileText, Search, X } from 'lucide-react';
import { CATEGORIES } from '@/lib/taxonomy';
import type { CategorySlug } from '@/types/content';

export const GLOBAL_SEARCH_EVENT = 'globalops:open-search';

export function openGlobalSearch(initialQuery?: string): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(
      new CustomEvent<{ query?: string }>(GLOBAL_SEARCH_EVENT, {
        detail: initialQuery ? { query: initialQuery } : undefined,
      })
    );
  }
}

interface FallbackIndexItem {
  title: string;
  url: string;
  category: CategorySlug | string;
  categoryName?: string;
  topic?: string;
  description?: string;
  primaryKeyword?: string;
  secondaryKeywords?: string[];
  directAnswer?: string;
}

interface SearchHit {
  id: string;
  title: string;
  url: string;
  excerpt: string;
  categoryLabel: string;
  categorySlug?: string;
}

interface PagefindModule {
  init?: () => Promise<void>;
  search: (
    query: string,
    options?: { filters?: Record<string, string | string[]> }
  ) => Promise<{
    results: Array<{
      id: string;
      data: () => Promise<{
        url: string;
        excerpt: string;
        meta?: Record<string, string>;
        filters?: Record<string, string[]>;
      }>;
    }>;
  }>;
}

const FILTER_OPTIONS: Array<{ value: 'all' | CategorySlug; label: string }> = [
  { value: 'all', label: '全部栏目' },
  { value: 'ecommerce', label: '跨境电商' },
  { value: 'network', label: '出海网络' },
  { value: 'social', label: '海外社媒' },
  { value: 'ai', label: 'AI生产力' },
  { value: 'resources', label: '全球工具' },
  { value: 'accounts', label: '账号帮助' },
  { value: 'developer', label: '开发者' },
];

function stripHtmlTags(html: string): string {
  return html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
}

function getCategoryLabel(slug?: string): string {
  if (!slug) return '技术文档';
  const meta = CATEGORIES[slug as CategorySlug];
  return meta ? meta.shortName : slug;
}

function inferCategoryFromUrl(url: string): string | undefined {
  const seg = url.replace(/^\/+/, '').split('/')[0];
  if (seg && seg in CATEGORIES) return seg;
  return undefined;
}

export function SearchDialog() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const pagefindRef = useRef<PagefindModule | null | 'unavailable'>(null);
  const fallbackIndexRef = useRef<FallbackIndexItem[] | null>(null);

  const headingId = useId();
  const inputId = useId();

  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | CategorySlug>('all');
  const [hits, setHits] = useState<SearchHit[]>([]);
  const [statusText, setStatusText] = useState('输入关键词检索全站技术文档、参数与排障指南');
  const [isSearching, setIsSearching] = useState(false);
  const [engineLabel, setEngineLabel] = useState<'pagefind' | 'json-index'>('pagefind');

  const openModal = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) {
      dialog.showModal();
    }
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  }, []);

  const closeModal = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
  }, []);

  // Listen to custom event and Cmd/Ctrl + K
  useEffect(() => {
    const handleOpenEvent = (event: Event) => {
      const detail = (event as CustomEvent<{ query?: string } | undefined>).detail;
      if (detail?.query) {
        setQuery(detail.query);
      }
      openModal();
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        if (dialogRef.current?.open) {
          closeModal();
        } else {
          openModal();
        }
      }
    };

    window.addEventListener(GLOBAL_SEARCH_EVENT, handleOpenEvent);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener(GLOBAL_SEARCH_EVENT, handleOpenEvent);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [openModal, closeModal]);

  // Light-dismiss fallback for browsers without native dialog closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if ('closedBy' in HTMLDialogElement.prototype) return;

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const rect = dialog.getBoundingClientRect();
      return (
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom
      );
    };

    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const loadFallbackIndex = useCallback(async (): Promise<FallbackIndexItem[]> => {
    if (fallbackIndexRef.current) {
      return fallbackIndexRef.current;
    }
    try {
      const res = await fetch('/search-index.json', { cache: 'force-cache' });
      if (!res.ok) return [];
      const payload = (await res.json()) as
        | FallbackIndexItem[]
        | { items?: FallbackIndexItem[]; articles?: FallbackIndexItem[] };
      const list = Array.isArray(payload)
        ? payload
        : Array.isArray(payload.items)
          ? payload.items
          : Array.isArray(payload.articles)
            ? payload.articles
            : [];
      fallbackIndexRef.current = list;
      return list;
    } catch {
      return [];
    }
  }, []);

  const loadPagefind = useCallback(async (): Promise<PagefindModule | null> => {
    if (pagefindRef.current === 'unavailable') return null;
    if (pagefindRef.current) return pagefindRef.current;

    try {
      const pagefindUrl = '/pagefind/pagefind.js';
      const mod = (await import(/* webpackIgnore: true */ pagefindUrl)) as PagefindModule;
      if (typeof mod?.search !== 'function') {
        pagefindRef.current = 'unavailable';
        return null;
      }
      if (typeof mod.init === 'function') {
        await mod.init();
      }
      pagefindRef.current = mod;
      return mod;
    } catch {
      pagefindRef.current = 'unavailable';
      return null;
    }
  }, []);

  const runFallbackSearch = useCallback(
    async (rawQuery: string, category: 'all' | CategorySlug): Promise<SearchHit[]> => {
      setEngineLabel('json-index');
      const items = await loadFallbackIndex();
      const q = rawQuery.trim().toLowerCase();
      const tokens = q.split(/\s+/).filter(Boolean);

      const filtered = items
        .filter((item) => {
          if (category !== 'all' && item.category !== category) {
            return false;
          }
          if (tokens.length === 0) return true;
          const haystack = [
            item.title,
            item.primaryKeyword,
            ...(item.secondaryKeywords ?? []),
            item.description,
            item.directAnswer,
            item.topic,
            item.categoryName,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          return tokens.every((token) => haystack.includes(token));
        })
        .map((item) => {
          const titleLower = (item.title || '').toLowerCase();
          const kwLower = (item.primaryKeyword || '').toLowerCase();
          let score = 0;
          if (q && titleLower.includes(q)) score += 10;
          if (q && kwLower.includes(q)) score += 6;
          return { item, score };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 12);

      return filtered.map(({ item }) => ({
        id: item.url,
        title: item.title,
        url: item.url,
        excerpt: item.description || item.directAnswer || '',
        categoryLabel: item.categoryName || getCategoryLabel(item.category),
        categorySlug: item.category,
      }));
    },
    [loadFallbackIndex]
  );

  // Execute search on query or category change
  useEffect(() => {
    let cancelled = false;
    const trimmed = query.trim();

    if (!trimmed && selectedCategory === 'all') {
      setHits([]);
      setIsSearching(false);
      setStatusText('输入关键词检索全站技术文档、参数与排障指南，或按上方栏目筛选');
      return;
    }

    const timer = window.setTimeout(async () => {
      setIsSearching(true);

      // Prefer Pagefind when a text query exists (with 1.5s safety fallback to instant JSON index)
      if (trimmed) {
        const pf = await Promise.race([
          loadPagefind(),
          new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 1500)),
        ]);
        if (pf && !cancelled) {
          try {
            setEngineLabel('pagefind');
            const res = await Promise.race([
              pf.search(trimmed),
              new Promise<never>((_, reject) =>
                window.setTimeout(() => reject(new Error('pagefind-timeout')), 2000)
              ),
            ]);
            const rawResults = res.results.slice(0, 20);
            const loaded = await Promise.all(
              rawResults.map(async (r) => {
                const data = await r.data();
                const inferredCat =
                  data.meta?.category ||
                  data.filters?.category?.[0] ||
                  inferCategoryFromUrl(data.url);
                return {
                  id: r.id,
                  title: data.meta?.title || data.url,
                  url: data.url,
                  excerpt: stripHtmlTags(data.excerpt || ''),
                  categorySlug: inferredCat,
                  categoryLabel: getCategoryLabel(inferredCat),
                } satisfies SearchHit;
              })
            );

            const scoped =
              selectedCategory === 'all'
                ? loaded
                : loaded.filter((item) => item.categorySlug === selectedCategory);

            if (!cancelled) {
              const sliced = scoped.slice(0, 12);
              setHits(sliced);
              setStatusText(
                sliced.length > 0
                  ? `已找到 ${sliced.length} 条相关技术文档（Pagefind 静态索引）`
                  : '未匹配到相关文档，请尝试更换关键词或切换栏目筛选'
              );
              setIsSearching(false);
            }
            return;
          } catch {
            // Fall through to JSON index fallback
          }
        }
      }

      const fallbackHits = await runFallbackSearch(trimmed, selectedCategory);
      if (!cancelled) {
        setHits(fallbackHits);
        setStatusText(
          fallbackHits.length > 0
            ? `已找到 ${fallbackHits.length} 条相关技术文档`
            : '未匹配到相关文档，请尝试更换关键词'
        );
        setIsSearching(false);
      }
    }, 150);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query, selectedCategory, loadPagefind, runFallbackSearch]);

  const activeCategoryName = useMemo(
    () => FILTER_OPTIONS.find((opt) => opt.value === selectedCategory)?.label ?? '全部栏目',
    [selectedCategory]
  );

  const handleNavigate = (url: string) => {
    closeModal();
    router.push(url);
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={headingId}
      {...({ closedby: 'any' } as Record<string, string>)}
      className="m-auto w-[min(92vw,720px)] max-h-[85dvh] overflow-hidden rounded-2xl border border-[#D6DFEE] bg-[#F9FAFC] p-0 text-[#151C2C] shadow-2xl"
    >
      <div className="flex max-h-[85dvh] flex-col">
        {/* Top Soft Header Bar */}
        <div className="flex items-center justify-between border-b border-[#D6DFEE] bg-white px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#163BCE]" aria-hidden="true" />
            <h1 id={headingId} className="m-0 text-sm font-bold tracking-wide text-[#151C2C]">
              GlobalOps 全站技术检索
            </h1>
            <span className="hidden rounded-full border border-[#D6DFEE] bg-[#EDF1F8] px-2.5 py-0.5 text-[11px] font-medium text-[#64748B] sm:inline-block">
              {engineLabel === 'pagefind' ? '全站全文索引' : '本地索引'}
            </span>
          </div>
          <button
            type="button"
            onClick={closeModal}
            aria-label="关闭搜索对话框"
            className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-[#D6DFEE] bg-[#F9FAFC] px-2.5 text-xs font-medium text-[#151C2C] transition-colors hover:border-[#151C2C] hover:bg-[#EDF1F8]"
          >
            <span className="font-mono text-[11px] text-[#64748B]">Esc</span>
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Search Input Form */}
        <div className="border-b border-[#D6DFEE] bg-white px-5 py-4">
          <label htmlFor={inputId} className="visually-hidden">
            搜索跨境电商网络、SD-WAN、独立站优化、TikTok直播与官方账号指南
          </label>
          <div className="relative flex items-center">
            <Search
              className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#163BCE]"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              id={inputId}
              type="text"
              inputMode="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="输入关键词，例如：IEPL、TTFB、OBS 码率、Passkey、GitHub..."
              autoFocus
              className="h-11 w-full rounded-xl border border-[#D6DFEE] bg-[#F9FAFC] pr-10 pl-10 text-sm text-[#151C2C] placeholder:text-[#64748B] transition-colors focus:border-[#163BCE] focus:bg-white"
            />
            {query ? (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  inputRef.current?.focus();
                }}
                aria-label="清空搜索词"
                className="absolute right-2.5 inline-flex h-7 w-7 items-center justify-center rounded-full text-[#64748B] hover:bg-[#EDF1F8] hover:text-[#151C2C]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          {/* Category Filters */}
          <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="按栏目筛选结果">
            {FILTER_OPTIONS.map((option) => {
              const active = selectedCategory === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSelectedCategory(option.value)}
                  className={`min-h-7 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'border-[#163BCE] bg-[#163BCE] text-white shadow-xs'
                      : 'border-[#D6DFEE] bg-[#F9FAFC] text-[#151C2C] hover:border-[#163BCE] hover:bg-[#EDF1F8]'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Status Bar */}
        <div
          aria-live="polite"
          className="flex items-center justify-between border-b border-[#E2E8F0] bg-[#EDF1F8]/65 px-5 py-2 text-xs text-[#64748B]"
        >
          <span>{isSearching ? '正在检索索引…' : statusText}</span>
          <span className="font-mono text-[11px] text-[#151C2C]">范围：{activeCategoryName}</span>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-3 sm:p-4">
          {hits.length > 0 ? (
            <ul className="m-0 grid gap-2 p-0 list-none">
              {hits.map((hit) => (
                <li key={hit.id}>
                  <a
                    href={hit.url}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigate(hit.url);
                    }}
                    className="group flex flex-col gap-1 rounded-xl border border-[#D6DFEE] bg-white p-3.5 text-left no-underline shadow-xs transition-all hover:border-[#163BCE] hover:bg-[#EDF1F8]/55"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <FileText
                          className="h-4 w-4 shrink-0 text-[#163BCE]"
                          aria-hidden="true"
                        />
                        <span className="text-sm font-bold text-[#151C2C] group-hover:text-[#163BCE]">
                          {hit.title}
                        </span>
                      </div>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#D6DFEE] bg-[#F9FAFC] px-2.5 py-0.5 font-mono text-[11px] text-[#64748B]">
                        {hit.categoryLabel}
                        <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                      </span>
                    </div>
                    {hit.excerpt ? (
                      <p className="m-0 pl-6 text-xs leading-relaxed text-[#64748B] line-clamp-2">
                        {hit.excerpt}
                      </p>
                    ) : null}
                    <span className="pl-6 font-mono text-[11px] text-[#64748B]/80">
                      {hit.url}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-xl border border-dashed border-[#D6DFEE] bg-white px-6 py-10 text-center">
              <p className="m-0 text-sm font-semibold text-[#151C2C]">
                {query.trim() || selectedCategory !== 'all'
                  ? '暂无符合条件的检索结果'
                  : '快捷技术检索'}
              </p>
              <p className="mt-1.5 mb-0 text-xs text-[#64748B]">
                支持检索 160+ 篇跨境电商基建、网络架构、海外社媒推流、AI 合规工作流及官方账号指南。
              </p>
            </div>
          )}
        </div>
      </div>
    </dialog>
  );
}

export default SearchDialog;
