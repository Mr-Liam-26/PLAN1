import { useEffect, useState, type FormEvent } from 'react';
import { Sparkles, X } from 'lucide-react';
import { DEPARTMENTS } from '../data/mockData';
import type {
  FormValidationErrors,
  PriorityLevel,
  RecordStatus,
  WorkRecord,
  WorkRecordFormValues,
} from '../types/types';
import {
  generateNextRecordCode,
  getTodayIsoDate,
  PRIORITY_OPTIONS,
  RECORD_STATUS_OPTIONS,
  validateWorkRecord,
} from '../utils/recordLogic';

interface RecordFormDrawerProps {
  open: boolean;
  editingRecord: WorkRecord | null;
  existingRecords: WorkRecord[];
  onClose: () => void;
  onSave: (values: WorkRecordFormValues, editingId?: string) => void;
}

function createInitialValues(editingRecord: WorkRecord | null): WorkRecordFormValues {
  if (editingRecord) {
    return {
      recordCode: editingRecord.recordCode,
      title: editingRecord.title,
      department: editingRecord.department,
      assignee: editingRecord.assignee,
      startDate: editingRecord.startDate,
      dueDate: editingRecord.dueDate,
      status: editingRecord.status,
      priority: editingRecord.priority,
      notes: editingRecord.notes,
    };
  }
  const today = getTodayIsoDate();
  return {
    recordCode: '',
    title: '',
    department: DEPARTMENTS[0].name,
    assignee: '',
    startDate: today,
    dueDate: '',
    status: 'Mới tạo',
    priority: 'Trung bình',
    notes: '',
  };
}

export function RecordFormDrawer({
  open,
  editingRecord,
  existingRecords,
  onClose,
  onSave,
}: RecordFormDrawerProps) {
  const [values, setValues] = useState<WorkRecordFormValues>(() =>
    createInitialValues(editingRecord)
  );
  const [errors, setErrors] = useState<FormValidationErrors>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (open) {
      setValues(createInitialValues(editingRecord));
      setErrors({});
      setSubmitted(false);
    }
  }, [open, editingRecord]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const isEditMode = Boolean(editingRecord);

  const updateField = <K extends keyof WorkRecordFormValues>(
    field: K,
    value: WorkRecordFormValues[K]
  ) => {
    const nextValues = { ...values, [field]: value };
    setValues(nextValues);

    // Kiểm tra trùng mã theo thời gian thực khi người dùng nhập mã hồ sơ
    if (field === 'recordCode' || submitted) {
      const nextErrors = validateWorkRecord(
        nextValues,
        existingRecords,
        editingRecord?.id
      );
      setErrors((prev) => ({
        ...prev,
        [field]: nextErrors[field],
        ...(field === 'startDate' || field === 'dueDate'
          ? { dueDate: nextErrors.dueDate }
          : {}),
      }));
    }
  };

  const handleSuggestCode = () => {
    const suggested = generateNextRecordCode(existingRecords);
    updateField('recordCode', suggested);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const validationErrors = validateWorkRecord(
      values,
      existingRecords,
      editingRecord?.id
    );
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    onSave(
      {
        ...values,
        recordCode: values.recordCode.trim().toUpperCase(),
        title: values.title.trim(),
        assignee: values.assignee.trim(),
        notes: values.notes.trim(),
      },
      editingRecord?.id
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="record-form-title"
    >
      {/* Lớp phủ nền */}
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Ngăn trượt bên phải */}
      <div className="relative z-10 flex h-full w-full max-w-xl flex-col border-l border-slate-200 bg-white shadow-2xl">
        {/* Header biểu mẫu */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <h2
              id="record-form-title"
              className="font-display text-lg font-bold text-slate-900"
            >
              {isEditMode ? 'Chỉnh sửa hồ sơ công việc' : 'Thêm mới hồ sơ / kế hoạch'}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              {isEditMode
                ? `Cập nhật thông tin cho mã hồ sơ ${editingRecord?.recordCode}`
                : 'Điền đầy đủ các trường bắt buộc (*) để lưu vào hệ thống.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng biểu mẫu"
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Nội dung biểu mẫu */}
        <form
          id="work-record-form"
          onSubmit={handleSubmit}
          noValidate
          className="flex-1 overflow-y-auto px-6 py-5 space-y-5"
        >
          {/* Mã hồ sơ */}
          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="field-record-code"
                className="block text-xs font-semibold text-slate-700"
              >
                Mã hồ sơ / công việc <span className="text-[#DC2626]">*</span>
              </label>
              {!isEditMode && (
                <button
                  type="button"
                  onClick={handleSuggestCode}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#1E3A8A] hover:underline"
                >
                  <Sparkles className="h-3 w-3" aria-hidden="true" />
                  <span>Gợi ý mã tự động</span>
                </button>
              )}
            </div>
            <input
              id="field-record-code"
              type="text"
              value={values.recordCode}
              onChange={(e) => updateField('recordCode', e.target.value)}
              placeholder="Ví dụ: HS-2026-017"
              aria-invalid={Boolean(errors.recordCode)}
              aria-describedby={errors.recordCode ? 'err-record-code' : undefined}
              className={`h-10 w-full rounded-lg border px-3 font-mono-tabular text-sm text-slate-900 placeholder:font-sans placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                errors.recordCode
                  ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
                  : 'border-slate-300 focus:border-[#0F2C59] focus:ring-[#0F2C59]/15'
              }`}
            />
            {errors.recordCode && (
              <p
                id="err-record-code"
                role="alert"
                className="mt-1.5 text-xs font-medium text-[#DC2626]"
              >
                {errors.recordCode}
              </p>
            )}
          </div>

          {/* Tên nội dung / hồ sơ */}
          <div>
            <label
              htmlFor="field-title"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Tên nội dung / hồ sơ <span className="text-[#DC2626]">*</span>
            </label>
            <input
              id="field-title"
              type="text"
              value={values.title}
              onChange={(e) => updateField('title', e.target.value)}
              placeholder="Nhập tên kế hoạch, đề xuất hoặc hồ sơ xử lý..."
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'err-title' : undefined}
              className={`h-10 w-full rounded-lg border px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                errors.title
                  ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
                  : 'border-slate-300 focus:border-[#0F2C59] focus:ring-[#0F2C59]/15'
              }`}
            />
            {errors.title && (
              <p
                id="err-title"
                role="alert"
                className="mt-1.5 text-xs font-medium text-[#DC2626]"
              >
                {errors.title}
              </p>
            )}
          </div>

          {/* Đơn vị phụ trách & Người phụ trách */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="field-department"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Đơn vị / Bộ phận phụ trách <span className="text-[#DC2626]">*</span>
              </label>
              <select
                id="field-department"
                value={values.department}
                onChange={(e) => updateField('department', e.target.value)}
                aria-invalid={Boolean(errors.department)}
                aria-describedby={errors.department ? 'err-department' : undefined}
                className={`h-10 w-full rounded-lg border bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 ${
                  errors.department
                    ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
                    : 'border-slate-300 focus:border-[#0F2C59] focus:ring-[#0F2C59]/15'
                }`}
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept.id} value={dept.name}>
                    {dept.name}
                  </option>
                ))}
              </select>
              {errors.department && (
                <p
                  id="err-department"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-[#DC2626]"
                >
                  {errors.department}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="field-assignee"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Người phụ trách <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="field-assignee"
                type="text"
                value={values.assignee}
                onChange={(e) => updateField('assignee', e.target.value)}
                placeholder="Họ và tên cán bộ xử lý"
                aria-invalid={Boolean(errors.assignee)}
                aria-describedby={errors.assignee ? 'err-assignee' : undefined}
                className={`h-10 w-full rounded-lg border px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 ${
                  errors.assignee
                    ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
                    : 'border-slate-300 focus:border-[#0F2C59] focus:ring-[#0F2C59]/15'
                }`}
              />
              {errors.assignee && (
                <p
                  id="err-assignee"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-[#DC2626]"
                >
                  {errors.assignee}
                </p>
              )}
            </div>
          </div>

          {/* Ngày bắt đầu & Thời hạn hoàn thành */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="field-start-date"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Ngày bắt đầu / Ngày tạo <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="field-start-date"
                type="date"
                value={values.startDate}
                onChange={(e) => updateField('startDate', e.target.value)}
                aria-invalid={Boolean(errors.startDate)}
                aria-describedby={errors.startDate ? 'err-start-date' : undefined}
                className={`h-10 w-full rounded-lg border px-3 text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 ${
                  errors.startDate
                    ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
                    : 'border-slate-300 focus:border-[#0F2C59] focus:ring-[#0F2C59]/15'
                }`}
              />
              {errors.startDate && (
                <p
                  id="err-start-date"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-[#DC2626]"
                >
                  {errors.startDate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="field-due-date"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Thời hạn hoàn thành <span className="text-[#DC2626]">*</span>
              </label>
              <input
                id="field-due-date"
                type="date"
                value={values.dueDate}
                onChange={(e) => updateField('dueDate', e.target.value)}
                aria-invalid={Boolean(errors.dueDate)}
                aria-describedby={errors.dueDate ? 'err-due-date' : undefined}
                className={`h-10 w-full rounded-lg border px-3 text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 ${
                  errors.dueDate
                    ? 'border-[#DC2626] focus:border-[#DC2626] focus:ring-[#DC2626]/15'
                    : 'border-slate-300 focus:border-[#0F2C59] focus:ring-[#0F2C59]/15'
                }`}
              />
              {errors.dueDate && (
                <p
                  id="err-due-date"
                  role="alert"
                  className="mt-1.5 text-xs font-medium text-[#DC2626]"
                >
                  {errors.dueDate}
                </p>
              )}
            </div>
          </div>

          {/* Trạng thái & Mức độ ưu tiên */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="field-status"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Trạng thái xử lý
              </label>
              <select
                id="field-status"
                value={values.status}
                onChange={(e) =>
                  updateField('status', e.target.value as RecordStatus)
                }
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F2C59] focus:outline-none focus:ring-2 focus:ring-[#0F2C59]/15"
              >
                {RECORD_STATUS_OPTIONS.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="field-priority"
                className="mb-1.5 block text-xs font-semibold text-slate-700"
              >
                Mức độ ưu tiên
              </label>
              <select
                id="field-priority"
                value={values.priority}
                onChange={(e) =>
                  updateField('priority', e.target.value as PriorityLevel)
                }
                className="h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F2C59] focus:outline-none focus:ring-2 focus:ring-[#0F2C59]/15"
              >
                {PRIORITY_OPTIONS.map((priority) => (
                  <option key={priority} value={priority}>
                    {priority}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Ghi chú chi tiết */}
          <div>
            <label
              htmlFor="field-notes"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Ghi chú chi tiết
            </label>
            <textarea
              id="field-notes"
              rows={4}
              value={values.notes}
              onChange={(e) => updateField('notes', e.target.value)}
              placeholder="Mô tả tiến độ hiện tại, các đầu mối phối hợp hoặc vướng mắc cần lưu ý..."
              className="w-full rounded-lg border border-slate-300 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F2C59] focus:outline-none focus:ring-2 focus:ring-[#0F2C59]/15"
            />
          </div>
        </form>

        {/* Footer nút hành động */}
        <div className="flex items-center justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Hủy bỏ
          </button>
          <button
            type="submit"
            form="work-record-form"
            className="rounded-lg bg-[#0F2C59] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#1E3A8A]"
          >
            {isEditMode ? 'Lưu thay đổi' : 'Lưu hồ sơ'}
          </button>
        </div>
      </div>
    </div>
  );
}
