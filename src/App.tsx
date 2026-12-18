import { useCallback, useEffect, useMemo, useState } from 'react';
import { ConfirmDeleteModal } from './components/ConfirmDeleteModal';
import { DashboardView } from './components/DashboardView';
import { RecordDetailModal } from './components/RecordDetailModal';
import { RecordFormDrawer } from './components/RecordFormDrawer';
import { RecordsTableView } from './components/RecordsTableView';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/ToastContainer';
import { Topbar } from './components/Topbar';
import type {
  AppView,
  FilterCriteria,
  SortConfig,
  SortField,
  ToastMessage,
  ToastType,
  WorkRecord,
  WorkRecordFormValues,
} from './types/types';
import { exportRecordsToExcel } from './utils/excelExport';
import { filterRecords, sortRecords } from './utils/recordLogic';
import {
  loadWorkRecords,
  resetWorkRecordsToSample,
  saveWorkRecords,
} from './utils/storage';

const INITIAL_FILTERS: FilterCriteria = {
  searchQuery: '',
  department: 'ALL',
  status: 'ALL',
  dateFrom: '',
  dateTo: '',
};

const INITIAL_SORT: SortConfig = {
  field: 'dueDate',
  direction: 'asc',
};

export default function App() {
  const [records, setRecords] = useState<WorkRecord[]>(() => loadWorkRecords());
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Trạng thái lọc, sắp xếp và phân trang cho trang Danh sách
  const [filters, setFilters] = useState<FilterCriteria>(INITIAL_FILTERS);
  const [sortConfig, setSortConfig] = useState<SortConfig>(INITIAL_SORT);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(8);

  // Trạng thái Drawer / Modal
  const [formOpen, setFormOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<WorkRecord | null>(null);
  const [detailRecord, setDetailRecord] = useState<WorkRecord | null>(null);
  const [deletingRecord, setDeletingRecord] = useState<WorkRecord | null>(null);

  // Thông báo Toast
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback(
    (type: ToastType, title: string, description?: string) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, type, title, description }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 4200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  useEffect(() => {
    saveWorkRecords(records);
  }, [records]);

  const filteredAndSortedRecords = useMemo(() => {
    const filtered = filterRecords(records, filters);
    return sortRecords(filtered, sortConfig);
  }, [records, filters, sortConfig]);

  const handleChangeFilters = (next: FilterCriteria) => {
    setFilters(next);
    setPage(1);
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setPage(1);
  };

  const handleToggleSort = (field: SortField) => {
    setSortConfig((prev) =>
      prev.field === field
        ? { field, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { field, direction: 'asc' }
    );
  };

  const handleOpenCreate = () => {
    setEditingRecord(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (record: WorkRecord) => {
    setEditingRecord(record);
    setFormOpen(true);
  };

  const handleSaveRecord = (values: WorkRecordFormValues, editingId?: string) => {
    const nowIso = new Date().toISOString();
    if (editingId) {
      setRecords((prev) =>
        prev.map((rec) =>
          rec.id === editingId
            ? {
                ...rec,
                ...values,
                updatedAt: nowIso,
              }
            : rec
        )
      );
      setFormOpen(false);
      setEditingRecord(null);
      pushToast(
        'success',
        'Cập nhật hồ sơ thành công',
        `Đã lưu thay đổi cho mã ${values.recordCode}.`
      );
    } else {
      const newRecord: WorkRecord = {
        id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        ...values,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setRecords((prev) => [newRecord, ...prev]);
      setFormOpen(false);
      setEditingRecord(null);
      setActiveView('records');
      setPage(1);
      pushToast(
        'success',
        'Thêm mới hồ sơ thành công',
        `Đã tạo hồ sơ ${values.recordCode} trong hệ thống.`
      );
    }
  };

  const handleConfirmDelete = (record: WorkRecord) => {
    setRecords((prev) => prev.filter((item) => item.id !== record.id));
    setDeletingRecord(null);
    pushToast(
      'success',
      'Đã xóa hồ sơ',
      `Hồ sơ ${record.recordCode} đã được xóa khỏi danh sách.`
    );
  };

  const handleExportExcel = () => {
    if (filteredAndSortedRecords.length === 0) {
      pushToast('error', 'Không thể xuất báo cáo', 'Danh sách đang lọc không có dữ liệu.');
      return;
    }
    try {
      const result = exportRecordsToExcel(filteredAndSortedRecords);
      pushToast(
        'success',
        'Xuất tệp Excel thành công',
        `Đã tải xuống ${result.fileName} (${result.count} bản ghi).`
      );
    } catch {
      pushToast('error', 'Xuất tệp thất bại', 'Đã xảy ra lỗi khi tạo tệp báo cáo Excel.');
    }
  };

  const handleResetSampleData = () => {
    const sample = resetWorkRecordsToSample();
    setRecords(sample);
    setFilters(INITIAL_FILTERS);
    setPage(1);
    pushToast(
      'info',
      'Đã khôi phục dữ liệu mẫu',
      `Hệ thống đã nạp lại ${sample.length} hồ sơ mẫu ban đầu.`
    );
  };

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] text-[#0F172A]">
      <Sidebar
        activeView={activeView}
        onChangeView={setActiveView}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
        onResetSampleData={handleResetSampleData}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar
          activeView={activeView}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onCreateNew={handleOpenCreate}
        />

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 sm:p-6 lg:p-8">
          {activeView === 'dashboard' ? (
            <DashboardView
              records={records}
              onViewDetail={(rec) => setDetailRecord(rec)}
              onNavigateToRecords={() => setActiveView('records')}
            />
          ) : (
            <RecordsTableView
              filteredRecords={filteredAndSortedRecords}
              totalRecordsCount={records.length}
              filters={filters}
              onChangeFilters={handleChangeFilters}
              onResetFilters={handleResetFilters}
              sortConfig={sortConfig}
              onToggleSort={handleToggleSort}
              page={page}
              pageSize={pageSize}
              onChangePage={setPage}
              onChangePageSize={(size) => {
                setPageSize(size);
                setPage(1);
              }}
              onCreateNew={handleOpenCreate}
              onViewDetail={(rec) => setDetailRecord(rec)}
              onEdit={handleOpenEdit}
              onRequestDelete={(rec) => setDeletingRecord(rec)}
              onExportExcel={handleExportExcel}
            />
          )}
        </main>
      </div>

      <RecordFormDrawer
        open={formOpen}
        editingRecord={editingRecord}
        existingRecords={records}
        onClose={() => {
          setFormOpen(false);
          setEditingRecord(null);
        }}
        onSave={handleSaveRecord}
      />

      <RecordDetailModal
        record={detailRecord}
        onClose={() => setDetailRecord(null)}
        onEdit={handleOpenEdit}
        onRequestDelete={(rec) => setDeletingRecord(rec)}
      />

      <ConfirmDeleteModal
        record={deletingRecord}
        onCancel={() => setDeletingRecord(null)}
        onConfirm={handleConfirmDelete}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
