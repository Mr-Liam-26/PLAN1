import { useEffect } from 'react';
import { Calendar, Building2, FileText, Pencil, Trash2, User, X } from 'lucide-react';
import type { WorkRecord } from '../types/types';
import { formatDateVN, getDaysUntilDue, getTodayIsoDate, isRecordOverdue } from '../utils/recordLogic';
import { PriorityLabel, StatusLabel } from './StatusIndicator';

interface RecordDetailModalProps {
  record: WorkRecord | null;
  onClose: () => void;
  onEdit: (record: WorkRecord) => void;
  onRequestDelete: (record: WorkRecord) => void;
}

export function RecordDetailModal({
  record,
  onClose,
  onEdit,
  onRequestDelete,
}: RecordDetailModalProps) {
  useEffect(() => {
    if (!record) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [record, onClose]);

  if (!record) return null;

  const todayIso = getTodayIsoDate();
  const overdue = isRecordOverdue(record, todayIso);
  const diffDays = getDaysUntilDue(record.dueDate, todayIso);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-modal-title"
    >
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-2xl overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-mono-tabular font-semibold text-[#0F2C59]">
                {record.recordCode}
              </span>
              <span aria-hidden="true">·</span>
              <span>Chi tiết hồ sơ công việc</span>
            </div>
            <h2
              id="detail-modal-title"
              className="mt-1 font-display text-lg font-bold text-slate-900"
            >
              {record.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ chi tiết"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="max-h-[70vh] overflow-y-auto px-6 py-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-3">
              <StatusLabel status={record.status} />
              <PriorityLabel priority={record.priority} />
            </div>
            {overdue ? (
              <span className="text-xs font-semibold text-[#B91C1C] tabular-nums">
                Quá hạn {Math.abs(diffDays)} ngày
              </span>
            ) : record.status !== 'Hoàn thành' && record.status !== 'Tạm dừng' ? (
              <span className="text-xs font-medium text-slate-600 tabular-nums">
                {diffDays === 0 ? 'Đến hạn hôm nay' : `Còn ${diffDays} ngày đến hạn`}
              </span>
            ) : null}
          </div>

          <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Đơn vị / Bộ phận phụ trách</span>
              </dt>
              <dd className="text-sm font-medium text-slate-900">
                {record.department}
              </dd>
            </div>

            <div className="space-y-1">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <User className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Người phụ trách</span>
              </dt>
              <dd className="text-sm font-medium text-slate-900">
                {record.assignee}
              </dd>
            </div>

            <div className="space-y-1">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Ngày bắt đầu / Ngày tạo</span>
              </dt>
              <dd className="font-mono-tabular text-sm font-medium text-slate-900">
                {formatDateVN(record.startDate)}
              </dd>
            </div>

            <div className="space-y-1">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Thời hạn hoàn thành</span>
              </dt>
              <dd
                className={`font-mono-tabular text-sm font-semibold ${
                  overdue ? 'text-[#B91C1C]' : 'text-slate-900'
                }`}
              >
                {formatDateVN(record.dueDate)}
              </dd>
            </div>
          </dl>

          <div className="border-t border-slate-100 pt-4">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ghi chú chi tiết</span>
            </div>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-700">
              {record.notes?.trim()
                ? record.notes
                : 'Chưa có ghi chú bổ sung cho hồ sơ này.'}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-3.5">
          <button
            type="button"
            onClick={() => {
              onClose();
              onRequestDelete(record);
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-[#B91C1C] transition-colors hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Xóa hồ sơ</span>
          </button>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Đóng
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onEdit(record);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F2C59] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E3A8A]"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Chỉnh sửa</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
