import { Menu, Plus } from 'lucide-react';
import type { AppView } from '../types/types';

interface TopbarProps {
  activeView: AppView;
  onOpenMobileNav: () => void;
  onCreateNew: () => void;
}

export function Topbar({ activeView, onOpenMobileNav, onCreateNew }: TopbarProps) {
  const pageMeta =
    activeView === 'dashboard'
      ? {
          breadcrumb: 'Hệ thống điều hành / Tổng quan',
          title: 'Bảng điều khiển tổng hợp',
        }
      : {
          breadcrumb: 'Hệ thống điều hành / Hồ sơ nội bộ',
          title: 'Danh sách kế hoạch & hồ sơ',
        };

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Mở trình đơn điều hướng"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900 lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="min-w-0">
          <p className="hidden truncate text-xs text-slate-500 sm:block">
            {pageMeta.breadcrumb}
          </p>
          <h1 className="truncate font-display text-base font-bold tracking-tight text-slate-900 sm:text-lg">
            {pageMeta.title}
          </h1>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <button
          type="button"
          onClick={onCreateNew}
          aria-label="Thêm mới hồ sơ"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2C59] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1E3A8A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F2C59] sm:gap-2 sm:px-4 sm:text-sm whitespace-nowrap shrink-0"
        >
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Thêm mới hồ sơ</span>
          <span className="sm:hidden">Thêm mới</span>
        </button>
      </div>
    </header>
  );
}
