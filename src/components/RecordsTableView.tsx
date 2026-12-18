import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FilterX,
  FolderSearch,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { DEPARTMENTS } from '../data/mockData';
import type {
  FilterCriteria,
  RecordStatus,
  SortConfig,
  SortField,
  WorkRecord,
} from '../types/types';
import {
  formatDateVN,
  getTodayIsoDate,
  isRecordOverdue,
  paginateRecords,
  RECORD_STATUS_OPTIONS,
} from '../utils/recordLogic';
import { PriorityLabel, StatusLabel } from './StatusIndicator';

interface RecordsTableViewProps {
  filteredRecords: WorkRecord[];
  totalRecordsCount: number;
  filters: FilterCriteria;
  onChangeFilters: (next: FilterCriteria) => void;
  onResetFilters: () => void;
  sortConfig: SortConfig;
  onToggleSort: (field: SortField) => void;
  page: number;
  pageSize: number;
  onChangePage: (page: number) => void;
  onChangePageSize: (size: number) => void;
  onCreateNew: () => void;
  onViewDetail: (record: WorkRecord) => void;
  onEdit: (record: WorkRecord) => void;
  onRequestDelete: (record: WorkRecord) => void;
  onExportExcel: () => void;
}

export function RecordsTableView({
  filteredRecords,
  totalRecordsCount,
  filters,
  onChangeFilters,
  onResetFilters,
  sortConfig,
  onToggleSort,
  page,
  pageSize,
  onChangePage,
  onChangePageSize,
  onCreateNew,
  onViewDetail,
  onEdit,
  onRequestDelete,
  onExportExcel,
}: RecordsTableViewProps) {
  const todayIso = getTodayIsoDate();
  const { items: pageItems, totalPages, currentPage } = paginateRecords(
    filteredRecords,
    page,
    pageSize
  );

  const hasActiveFilters =
    filters.searchQuery.trim() !== '' ||
    filters.department !== 'ALL' ||
    filters.status !== 'ALL' ||
    filters.dateFrom !== '' ||
    filters.dateTo !== '';

  const renderSortIcon = (field: SortField) => {
    if (sortConfig.field !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />;
    }
    return sortConfig.direction === 'asc' ? (
      <ArrowUp className="h-3.5 w-3.5 text-[#0F2C59]" aria-hidden="true" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[#0F2C59]" aria-hidden="true" />
    );
  };

  return (
    <div className="space-y-5">
      {/* Thanh tìm kiếm & Bộ lọc đa tiêu chí */}
      <section
        aria-label="Tìm kiếm và bộ lọc hồ sơ"
        className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5"
      >
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-12">
          {/* Ô tìm kiếm nhanh */}
          <div className="xl:col-span-4">
            <label
              htmlFor="search-records"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Tìm kiếm nhanh
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="search-records"
                type="search"
                value={filters.searchQuery}
                onChange={(e) =>
                  onChangeFilters({ ...filters, searchQuery: e.target.value })
                }
                placeholder="Mã hồ sơ, tên nội dung, người phụ trách..."
                className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2C59] focus:outline-none focus:ring-2 focus:ring-[#0F2C59]/15"
              />
            </div>
          </div>

          {/* Lọc theo Đơn vị / Phòng ban */}
          <div className="xl:col-span-3">
            <label
              htmlFor="filter-department"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Đơn vị / Phòng ban
            </label>
            <select
              id="filter-department"
              value={filters.department}
              onChange={(e) =>
                onChangeFilters({ ...filters, department: e.target.value })
              }
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F2C59] focus:outline-none focus:ring-2 focus:ring-[#0F2C59]/15"
            >
              <option value="ALL">Tất cả đơn vị</option>
              {DEPARTMENTS.map((dept) => (
                <option key={dept.id} value={dept.name}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          {/* Lọc theo Trạng thái */}
          <div className="xl:col-span-2">
            <label
              htmlFor="filter-status"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Trạng thái
            </label>
            <select
              id="filter-status"
              value={filters.status}
              onChange={(e) =>
                onChangeFilters({
                  ...filters,
                  status: e.target.value as RecordStatus | 'ALL',
                })
              }
              className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F2C59] focus:outline-none focus:ring-2 focus:ring-[#0F2C59]/15"
            >
              <option value="ALL">Tất cả trạng thái</option>
              {RECORD_STATUS_OPTIONS.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          {/* Lọc theo khoảng thời gian (Thời hạn) */}
          <div className="grid grid-cols-2 gap-2 md:col-span-2 xl:col-span-3">
            <div>
              <label
                htmlFor="filter-date-from"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Hạn từ ngày
              </label>
              <input
                id="filter-date-from"
                type="date"
                value={filters.dateFrom}
                onChange={(e) =>
                  onChangeFilters({ ...filters, dateFrom: e.target.value })
                }
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900 tabular-nums focus:border-[#0F2C59] focus:outline-none focus:ring-2 focus:ring-[#0F2C59]/15"
              />
            </div>
            <div>
              <label
                htmlFor="filter-date-to"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Đến ngày
              </label>
              <input
                id="filter-date-to"
                type="date"
                value={filters.dateTo}
                onChange={(e) =>
                  onChangeFilters({ ...filters, dateTo: e.target.value })
                }
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900 tabular-nums focus:border-[#0F2C59] focus:outline-none focus:ring-2 focus:ring-[#0F2C59]/15"
              />
            </div>
          </div>
        </div>

        {/* Thanh hành động và thống kê bộ lọc */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3.5">
          <div className="flex flex-wrap items-center gap-3">
            <p className="text-xs text-slate-600 tabular-nums">
              Hiển thị{' '}
              <span className="font-semibold text-slate-900">
                {filteredRecords.length}
              </span>{' '}
              / {totalRecordsCount} hồ sơ
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 whitespace-nowrap"
              >
                <FilterX className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Xóa bộ lọc</span>
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={onExportExcel}
              disabled={filteredRecords.length === 0}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 hover:text-[#0F2C59] disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Download className="h-4 w-4 text-[#15803D]" aria-hidden="true" />
              <span>Xuất Excel (.xlsx)</span>
            </button>

            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#0F2C59] bg-white px-3.5 py-2 text-xs font-semibold text-[#0F2C59] transition-colors hover:bg-[#0F2C59]/5 whitespace-nowrap shrink-0"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              <span>Thêm mới</span>
            </button>
          </div>
        </div>
      </section>

      {/* Bảng dữ liệu quản lý */}
      <section
        aria-label="Bảng danh sách hồ sơ"
        className="overflow-hidden rounded-xl border border-slate-200 bg-white"
      >
        {filteredRecords.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
              <FolderSearch className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="mt-4 font-display text-base font-semibold text-slate-900">
              Không tìm thấy hồ sơ phù hợp
            </h2>
            <p className="mt-1 max-w-md text-sm text-slate-500">
              {hasActiveFilters
                ? 'Không có bản ghi nào khớp với từ khóa hoặc tiêu chí lọc hiện tại.'
                : 'Hệ thống chưa có hồ sơ nào. Hãy tạo hồ sơ đầu tiên để bắt đầu theo dõi.'}
            </p>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Đặt lại bộ lọc
                </button>
              )}
              <button
                type="button"
                onClick={onCreateNew}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2C59] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E3A8A]"
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Thêm mới hồ sơ</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                    <th scope="col" className="px-4 py-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onToggleSort('recordCode')}
                        className="inline-flex items-center gap-1.5 hover:text-slate-900"
                      >
                        <span>Mã hồ sơ</span>
                        {renderSortIcon('recordCode')}
                      </button>
                    </th>
                    <th scope="col" className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => onToggleSort('title')}
                        className="inline-flex items-center gap-1.5 hover:text-slate-900"
                      >
                        <span>Tên nội dung / Hồ sơ</span>
                        {renderSortIcon('title')}
                      </button>
                    </th>
                    <th scope="col" className="px-4 py-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onToggleSort('department')}
                        className="inline-flex items-center gap-1.5 hover:text-slate-900"
                      >
                        <span>Đơn vị phụ trách</span>
                        {renderSortIcon('department')}
                      </button>
                    </th>
                    <th scope="col" className="px-4 py-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onToggleSort('assignee')}
                        className="inline-flex items-center gap-1.5 hover:text-slate-900"
                      >
                        <span>Người phụ trách</span>
                        {renderSortIcon('assignee')}
                      </button>
                    </th>
                    <th scope="col" className="px-4 py-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onToggleSort('dueDate')}
                        className="inline-flex items-center gap-1.5 hover:text-slate-900"
                      >
                        <span>Thời hạn</span>
                        {renderSortIcon('dueDate')}
                      </button>
                    </th>
                    <th scope="col" className="px-4 py-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onToggleSort('priority')}
                        className="inline-flex items-center gap-1.5 hover:text-slate-900"
                      >
                        <span>Ưu tiên</span>
                        {renderSortIcon('priority')}
                      </button>
                    </th>
                    <th scope="col" className="px-4 py-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onToggleSort('status')}
                        className="inline-flex items-center gap-1.5 hover:text-slate-900"
                      >
                        <span>Trạng thái</span>
                        {renderSortIcon('status')}
                      </button>
                    </th>
                    <th scope="col" className="px-4 py-3 text-right whitespace-nowrap">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {pageItems.map((rec) => {
                    const overdue = isRecordOverdue(rec, todayIso);
                    return (
                      <tr
                        key={rec.id}
                        className="transition-colors hover:bg-slate-50/80"
                      >
                        <td className="px-4 py-3 align-top whitespace-nowrap">
                          <span className="font-mono-tabular text-xs font-semibold text-[#0F2C59]">
                            {rec.recordCode}
                          </span>
                        </td>
                        <td className="max-w-[320px] px-4 py-3 align-top">
                          <button
                            type="button"
                            onClick={() => onViewDetail(rec)}
                            className="text-left font-medium text-slate-900 hover:text-[#1E3A8A] hover:underline line-clamp-2"
                          >
                            {rec.title}
                          </button>
                        </td>
                        <td className="px-4 py-3 align-top text-xs text-slate-600 whitespace-nowrap">
                          {rec.department}
                        </td>
                        <td className="px-4 py-3 align-top text-xs font-medium text-slate-800 whitespace-nowrap">
                          {rec.assignee}
                        </td>
                        <td className="px-4 py-3 align-top whitespace-nowrap">
                          <div className="font-mono-tabular text-xs text-slate-800">
                            {formatDateVN(rec.dueDate)}
                          </div>
                          {overdue && (
                            <span className="mt-0.5 block text-[11px] font-semibold text-[#B91C1C]">
                              Đã quá hạn
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3 align-top whitespace-nowrap">
                          <PriorityLabel priority={rec.priority} />
                        </td>
                        <td className="px-4 py-3 align-top whitespace-nowrap">
                          <StatusLabel status={rec.status} />
                        </td>
                        <td className="px-4 py-3 align-top text-right whitespace-nowrap">
                          <div className="inline-flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => onViewDetail(rec)}
                              aria-label={`Xem chi tiết ${rec.recordCode}`}
                              title="Xem chi tiết"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#0F2C59]"
                            >
                              <Eye className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onEdit(rec)}
                              aria-label={`Chỉnh sửa ${rec.recordCode}`}
                              title="Chỉnh sửa"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-[#1E3A8A]"
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onRequestDelete(rec)}
                              aria-label={`Xóa ${rec.recordCode}`}
                              title="Xóa"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-red-50 hover:text-[#B91C1C]"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Phân trang */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 bg-white px-4 py-3">
              <div className="flex items-center gap-2 text-xs text-slate-600">
                <label htmlFor="page-size-select">Số dòng mỗi trang:</label>
                <select
                  id="page-size-select"
                  value={pageSize}
                  onChange={(e) => onChangePageSize(Number(e.target.value))}
                  className="h-8 rounded-md border border-slate-300 bg-white px-2 text-xs text-slate-900 tabular-nums focus:border-[#0F2C59] focus:outline-none"
                >
                  <option value={5}>5</option>
                  <option value={8}>8</option>
                  <option value={12}>12</option>
                  <option value={20}>20</option>
                </select>
                <span className="ml-2 tabular-nums text-slate-500">
                  Trang {currentPage} / {totalPages}
                </span>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onChangePage(currentPage - 1)}
                  disabled={currentPage <= 1}
                  aria-label="Trang trước"
                  className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Trước</span>
                </button>

                {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                  (pageNum) => (
                    <button
                      key={pageNum}
                      type="button"
                      onClick={() => onChangePage(pageNum)}
                      aria-label={`Trang ${pageNum}`}
                      aria-current={pageNum === currentPage ? 'page' : undefined}
                      className={`inline-flex h-8 min-w-[32px] items-center justify-center rounded-md px-2 text-xs font-medium tabular-nums transition-colors ${
                        pageNum === currentPage
                          ? 'bg-[#0F2C59] text-white'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {pageNum}
                    </button>
                  )
                )}

                <button
                  type="button"
                  onClick={() => onChangePage(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                  aria-label="Trang sau"
                  className="inline-flex h-8 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                >
                  <span>Sau</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
