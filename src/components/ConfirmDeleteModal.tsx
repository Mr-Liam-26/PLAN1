import { AlertTriangle, X } from 'lucide-react';
import type { WorkRecord } from '../types/types';

interface ConfirmDeleteModalProps {
  record: WorkRecord | null;
  onCancel: () => void;
  onConfirm: (record: WorkRecord) => void;
}

export function ConfirmDeleteModal({
  record,
  onCancel,
  onConfirm,
}: ConfirmDeleteModalProps) {
  if (!record) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="delete-dialog-title"
      aria-describedby="delete-dialog-desc"
    >
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-[1px]"
        onClick={onCancel}
        aria-hidden="true"
      />

      <div className="relative z-10 w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-50 text-[#DC2626]">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </div>
          <div className="min-w-0 flex-1">
            <h2
              id="delete-dialog-title"
              className="font-display text-base font-bold text-slate-900"
            >
              Xác nhận xóa hồ sơ
            </h2>
            <p
              id="delete-dialog-desc"
              className="mt-1.5 text-sm leading-relaxed text-slate-600"
            >
              Bạn có chắc chắn muốn xóa hồ sơ{' '}
              <span className="font-mono-tabular font-semibold text-slate-900">
                {record.recordCode}
              </span>{' '}
              (“{record.title}”)? Thao tác này không thể hoàn tác.
            </p>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Đóng hộp thoại xác nhận"
            className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Hủy bỏ
          </button>
          <button
            type="button"
            onClick={() => onConfirm(record)}
            className="rounded-lg bg-[#DC2626] px-4 py-2 text-xs font-semibold text-white hover:bg-[#B91C1C]"
          >
            Xác nhận xóa
          </button>
        </div>
      </div>
    </div>
  );
}
