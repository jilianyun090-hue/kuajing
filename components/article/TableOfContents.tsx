'use client';

import React, { useEffect, useRef, useState } from 'react';
import { List } from 'lucide-react';

export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

export interface TableOfContentsProps {
  headings: TocHeading[];
  title?: string;
}

export function TableOfContents({
  headings,
  title = '本篇技术目录',
}: TableOfContentsProps) {
  const navRef = useRef<HTMLElement | null>(null);
  const [activeId, setActiveId] = useState<string>(() => headings[0]?.id ?? '');
  const [usesNativeScrollspy, setUsesNativeScrollspy] = useState(false);

  useEffect(() => {
    if (!headings || headings.length === 0 || typeof window === 'undefined') return;

    const supportsScrollTargetGroup =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('scroll-target-group: auto');

    setUsesNativeScrollspy(supportsScrollTargetGroup);

    if (supportsScrollTargetGroup) {
      const syncNativeTarget = () => {
        const nav = navRef.current;
        if (!nav) return;
        try {
          const currentLink = nav.querySelector('a:target-current');
          const href = currentLink?.getAttribute('href');
          if (href && href.startsWith('#')) {
            setActiveId(href.slice(1));
          }
        } catch {
          // Ignore selector errors if browser partially supports property
        }
      };

      syncNativeTarget();
      document.addEventListener('scrollend', syncNativeTarget, { passive: true });
      return () => {
        document.removeEventListener('scrollend', syncNativeTarget);
      };
    }

    // Fallback: IntersectionObserver for browsers without scroll-target-group
    const elements = headings
      .map((h) => document.getElementById(h.id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0) return;

    const visibleMap = new Map<string, boolean>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibleMap.set(entry.target.id, entry.isIntersecting);
        }

        const firstVisible = headings.find((h) => visibleMap.get(h.id));
        if (firstVisible) {
          setActiveId(firstVisible.id);
          return;
        }

        // If none intersecting in the band, pick the last heading above the fold
        let passedId = headings[0]?.id ?? '';
        for (const el of elements) {
          if (el.getBoundingClientRect().top <= 140) {
            passedId = el.id;
          }
        }
        if (passedId) {
          setActiveId(passedId);
        }
      },
      {
        rootMargin: '-18% 0px -65% 0px',
        threshold: 0,
      }
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => {
      observer.disconnect();
    };
  }, [headings]);

  if (!headings || headings.length === 0) {
    return null;
  }

  const handleLinkClick = (id: string) => {
    setActiveId(id);
    const target = document.getElementById(id);
    if (target) {
      requestAnimationFrame(() => {
        target.focus({ preventScroll: true });
      });
    }
  };

  return (
    <aside
      aria-label="文章章节导航"
      className="sticky top-24 rounded-2xl border border-[#D6DFEE] bg-white p-4 shadow-xs sm:p-5"
    >
      <div className="mb-3 flex items-center justify-between border-b border-[#E2E8F0] pb-2.5">
        <div className="flex items-center gap-2">
          <List className="h-4 w-4 text-[#163BCE]" aria-hidden="true" />
          <h2 className="m-0 text-xs font-bold tracking-wider text-[#151C2C]">
            {title}
          </h2>
        </div>
        <span className="rounded-full bg-[#EDF1F8] px-2 py-0.5 font-mono text-[10px] font-medium text-[#64748B] tabular-nums">
          {headings.length} 节
        </span>
      </div>

      <nav ref={navRef} aria-label="章节锚点列表" className="toc-nav max-h-[65dvh] overflow-y-auto pr-1">
        <ul className="m-0 grid gap-0.5 p-0 list-none">
          {headings.map((heading) => {
            const isActive = activeId === heading.id;
            const fallbackClass = !usesNativeScrollspy && isActive ? 'target-current' : '';

            return (
              <li key={heading.id}>
                <a
                  href={`#${heading.id}`}
                  aria-current={isActive ? 'true' : undefined}
                  onClick={() => handleLinkClick(heading.id)}
                  className={`toc-link ${fallbackClass} ${
                    heading.level === 3 ? 'pl-6 text-[13px]' : 'font-medium'
                  }`}
                >
                  {heading.text}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}

export default TableOfContents;
