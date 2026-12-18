import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  CheckCircle2,
  Clock,
  FilePlus2,
  PauseCircle,
} from 'lucide-react';
import type { PriorityLevel, RecordStatus } from '../types/types';

export function StatusLabel({ status }: { status: RecordStatus }) {
  switch (status) {
    case 'Hoàn thành':
      return (
        <span className="inline-flex items-center gap-1.5 rounded bg-[#ECFDF5] px-2 py-0.5 text-xs font-medium text-[#15803D] whitespace-nowrap">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
    case 'Đang xử lý':
      return (
        <span className="inline-flex items-center gap-1.5 rounded bg-[#EFF6FF] px-2 py-0.5 text-xs font-medium text-[#1E40AF] whitespace-nowrap">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
    case 'Chờ duyệt':
      return (
        <span className="inline-flex items-center gap-1.5 rounded bg-[#FFFBEB] px-2 py-0.5 text-xs font-medium text-[#B45309] whitespace-nowrap">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
    case 'Tạm dừng':
      return (
        <span className="inline-flex items-center gap-1.5 rounded bg-[#FEF2F2] px-2 py-0.5 text-xs font-medium text-[#B91C1C] whitespace-nowrap">
          <PauseCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
    case 'Mới tạo':
    default:
      return (
        <span className="inline-flex items-center gap-1.5 rounded bg-[#F1F5F9] px-2 py-0.5 text-xs font-medium text-[#475569] whitespace-nowrap">
          <FilePlus2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{status}</span>
        </span>
      );
  }
}

export function PriorityLabel({ priority }: { priority: PriorityLevel }) {
  switch (priority) {
    case 'Cao':
      return (
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C] whitespace-nowrap">
          <ArrowUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Cao</span>
        </span>
      );
    case 'Trung bình':
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#B45309] whitespace-nowrap">
          <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Trung bình</span>
        </span>
      );
    case 'Thấp':
    default:
      return (
        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#475569] whitespace-nowrap">
          <ArrowDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Thấp</span>
        </span>
      );
  }
}
