'use client';

import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Calculator, Menu, Search, X } from 'lucide-react';
import { PRIMARY_NAV_ITEMS } from '@/lib/taxonomy';
import type { CategorySlug } from '@/types/content';
import { openGlobalSearch } from '@/components/layout/SearchDialog';

export function SiteHeader() {
  const pathname = usePathname() || '/';
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);

  const mobileDialogRef = useRef<HTMLDialogElement | null>(null);
  const mobileCloseBtnRef = useRef<HTMLButtonElement | null>(null);
  const mobileTitleId = useId();

  const isNavItemActive = useCallback(
    (slug: CategorySlug, href: string) => {
      if (pathname === href || pathname.startsWith(href)) return true;
      if (slug === 'resources' && pathname.startsWith('/accounts/')) return false;
      return false;
    },
    [pathname]
  );

  const isLinkActive = useCallback(
    (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href)),
    [pathname]
  );

  useEffect(() => {
    if (mobileDialogRef.current?.open) {
      mobileDialogRef.current.close();
    }
  }, [pathname]);

  useEffect(() => {
    const dialog = mobileDialogRef.current;
    if (!dialog) return;

    const handleClose = () => setIsMobileDrawerOpen(false);
    dialog.addEventListener('close', handleClose);

    if ('closedBy' in HTMLDialogElement.prototype) {
      return () => dialog.removeEventListener('close', handleClose);
    }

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
      if (pressedOutside && isOutside(e)) dialog.close();
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onPointerDown);
    dialog.addEventListener('pointerup', onPointerUp);
    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', onPointerDown);
      dialog.removeEventListener('pointerup', onPointerUp);
    };
  }, []);

  const openMobileDrawer = () => {
    const dialog = mobileDialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    setIsMobileDrawerOpen(true);
    requestAnimationFrame(() => mobileCloseBtnRef.current?.focus());
  };

  const closeMobileDrawer = () => {
    const dialog = mobileDialogRef.current;
    if (dialog?.open) dialog.close();
  };

  const navLinks = [
    { key: 'home', label: '首页门户', href: '/', active: pathname === '/' },
    ...PRIMARY_NAV_ITEMS.map((item) => ({
      key: item.slug as string,
      label: item.label,
      href: item.href,
      active: isNavItemActive(item.slug, item.href),
    })),
    { key: 'accounts', label: '账号帮助', href: '/accounts/', active: isLinkActive('/accounts/') },
    { key: 'topics', label: '全站专题', href: '/topics/', active: isLinkActive('/topics/') },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/10 bg-[#0F1E2E] text-white shadow-sm">
      <a href="#main-content" className="skip-link visually-hidden">
        跳至正文内容
      </a>

      <div className="mx-auto flex h-[60px] max-w-[1400px] items-center justify-between gap-3 px-4 sm:px-5">
        {/* 左侧 Brand 标志 */}
        <Link href="/" className="group flex shrink-0 items-center gap-2.5 no-underline">
          <span
            aria-hidden="true"
            className="grid h-8 w-8 grid-cols-2 grid-rows-2 gap-0.5 rounded-lg border border-white/15 bg-[#162B40] p-1.5 transition-transform duration-200 group-hover:scale-105"
          >
            <span className="rounded-[2px] bg-[#14B8A6]" />
            <span className="rounded-[2px] bg-white/90" />
            <span className="rounded-[2px] bg-white/90" />
            <span className="rounded-[2px] bg-[#EA7A1E]" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[15px] font-bold tracking-tight whitespace-nowrap text-white">
              GlobalOps 出海技术志
            </span>
            <span className="mt-1 text-[10px] font-medium whitespace-nowrap text-[#93A8C1]">
              出海网络加速 · AI工具 · 实用技术门户
            </span>
          </span>
        </Link>

        {/* 中部：全部扁平分类直接展开在顶部 */}
        <nav aria-label="主导航" className="hidden lg:flex min-w-0 flex-1 items-center justify-center">
          <ul className="m-0 flex flex-wrap items-center justify-center gap-1 p-0 list-none">
            {navLinks.map((item) => (
              <li key={item.key}>
                <Link
                  href={item.href}
                  aria-current={item.active ? 'page' : undefined}
                  className={`inline-flex h-8 items-center rounded-lg px-2.5 text-[13px] whitespace-nowrap no-underline transition-colors ${
                    item.active
                      ? 'bg-[#0F766E] font-semibold text-white shadow-xs'
                      : 'font-medium text-[#CBD5E1] hover:bg-white/10 hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* 右侧：检索按钮 + 橙色工具库主按钮 */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => openGlobalSearch()}
            aria-label="打开全站技术检索（快捷键 Command 或 Ctrl 加 K）"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/15 bg-white/8 px-3 text-xs font-medium whitespace-nowrap text-slate-100 transition-colors hover:border-white/30 hover:bg-white/15"
          >
            <Search className="h-3.5 w-3.5 text-[#5EEAD4]" aria-hidden="true" />
            <span>搜索</span>
          </button>

          <Link
            href="/tools/"
            className="hidden sm:inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#EA7A1E] px-3 text-xs font-semibold whitespace-nowrap text-white no-underline shadow-xs transition-colors hover:bg-[#D46A13]"
          >
            <Calculator className="h-3.5 w-3.5" aria-hidden="true" />
            <span>6大工具</span>
          </Link>

          <button
            type="button"
            onClick={openMobileDrawer}
            aria-expanded={isMobileDrawerOpen}
            aria-controls="mobile-nav-dialog"
            aria-label="打开移动导航菜单"
            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-white/10 text-white hover:bg-white/20 lg:hidden"
          >
            <Menu className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 移动端抽屉菜单 */}
      <dialog
        id="mobile-nav-dialog"
        ref={mobileDialogRef}
        aria-labelledby={mobileTitleId}
        {...({ closedby: 'any' } as Record<string, string>)}
        className="m-0 ml-auto h-dvh max-h-none w-[min(88vw,360px)] rounded-l-2xl border-l border-slate-200 bg-[#F3F5F8] p-0 text-[#151C2C] shadow-2xl"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-white/10 bg-[#0F1E2E] px-5 py-4 text-white">
            <h1 id={mobileTitleId} className="m-0 text-sm font-bold tracking-wide text-white">
              GlobalOps 门户导航
            </h1>
            <button
              ref={mobileCloseBtnRef}
              type="button"
              autoFocus
              onClick={closeMobileDrawer}
              aria-label="关闭导航菜单"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/20 bg-white/10 text-white hover:bg-white/20"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="移动端主导航" className="flex-1 overflow-y-auto p-4">
            <ul className="m-0 grid gap-2 p-0 list-none">
              {PRIMARY_NAV_ITEMS.map((item) => {
                const active = isNavItemActive(item.slug, item.href);
                return (
                  <li key={item.slug}>
                    <Link
                      href={item.href}
                      aria-current={active ? 'page' : undefined}
                      onClick={closeMobileDrawer}
                      className={`flex items-center justify-between rounded-xl border p-3 text-sm font-semibold no-underline ${
                        active
                          ? 'border-[#0F766E] bg-[#0F766E] text-white'
                          : 'border-slate-200 bg-white text-[#151C2C] hover:border-[#0E7490]'
                      }`}
                    >
                      <span>{item.label}</span>
                      <ArrowRight className="h-4 w-4 opacity-75" aria-hidden="true" />
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-200 pt-4">
              <Link
                href="/accounts/"
                onClick={closeMobileDrawer}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-center text-xs font-semibold text-[#151C2C] no-underline hover:border-[#0E7490]"
              >
                账号帮助中心
              </Link>
              <Link
                href="/topics/"
                onClick={closeMobileDrawer}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-center text-xs font-semibold text-[#151C2C] no-underline hover:border-[#0E7490]"
              >
                全站专题
              </Link>
              <Link
                href="/tools/"
                onClick={closeMobileDrawer}
                className="rounded-xl bg-[#EA7A1E] px-3 py-2.5 text-center text-xs font-semibold text-white no-underline hover:bg-[#D46A13]"
              >
                6 大工程工具
              </Link>
              <Link
                href="/about/"
                onClick={closeMobileDrawer}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-center text-xs font-semibold text-[#151C2C] no-underline hover:border-[#0E7490]"
              >
                编辑规范与透明
              </Link>
            </div>
          </nav>
        </div>
      </dialog>
    </header>
  );
}

export default SiteHeader;
