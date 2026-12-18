import {
  Building2,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  LayoutDashboard,
  RotateCcw,
  X,
} from 'lucide-react';
import type { AppView } from '../types/types';

interface SidebarProps {
  activeView: AppView;
  onChangeView: (view: AppView) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onResetSampleData: () => void;
}

export function Sidebar({
  activeView,
  onChangeView,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onResetSampleData,
}: SidebarProps) {
  const navItems: { id: AppView; label: string; icon: typeof LayoutDashboard }[] = [
    { id: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
    { id: 'records', label: 'Quản lý hồ sơ', icon: FolderKanban },
  ];

  const handleNavClick = (view: AppView) => {
    onChangeView(view);
    onCloseMobile();
  };

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[1px] lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Điều hướng chính"
        className={`fixed inset-y-0 left-0 z-50 flex flex-col border-r border-slate-200 bg-white transition-all duration-200 lg:sticky lg:top-0 lg:z-auto lg:h-screen ${
          collapsed ? 'lg:w-[76px]' : 'lg:w-[252px]'
        } ${
          mobileOpen ? 'translate-x-0 w-[264px]' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Thương hiệu hệ thống */}
        <div
          className={`flex h-16 items-center border-b border-slate-200 px-4 ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#0F2C59] text-white">
              <Building2 className="h-5 w-5" aria-hidden="true" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate font-display text-sm font-bold tracking-tight text-[#0F2C59]">
                  Quản Trị Nội Bộ
                </p>
                <p className="truncate text-[11px] text-slate-500">
                  Kế hoạch &amp; Hồ sơ
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Đóng thanh điều hướng"
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Danh mục chức năng */}
        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                title={collapsed ? item.label : undefined}
                aria-current={isActive ? 'page' : undefined}
                className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                  isActive
                    ? 'bg-[#0F2C59] text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                } ${collapsed ? 'justify-center px-2' : ''}`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Tác vụ phụ & Nút thu gọn */}
        <div className="border-t border-slate-200 p-3 space-y-1">
          <button
            type="button"
            onClick={onResetSampleData}
            title={collapsed ? 'Khôi phục dữ liệu mẫu' : undefined}
            aria-label="Khôi phục dữ liệu mẫu"
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 whitespace-nowrap ${
              collapsed ? 'justify-center px-2' : ''
            }`}
          >
            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span className="truncate">Khôi phục dữ liệu mẫu</span>}
          </button>

          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Mở rộng thanh bên' : 'Thu gọn thanh bên'}
            aria-expanded={!collapsed}
            className={`hidden w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 lg:flex whitespace-nowrap ${
              collapsed ? 'justify-center px-2' : ''
            }`}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <>
                <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="truncate">Thu gọn thanh bên</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}
