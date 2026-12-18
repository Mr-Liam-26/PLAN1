import type {
  DashboardStats,
  Department,
  DepartmentStatItem,
  FilterCriteria,
  FormValidationErrors,
  PriorityLevel,
  RecordStatus,
  SortConfig,
  StatusStatItem,
  WorkRecord,
  WorkRecordFormValues,
} from '../types/types';

export const RECORD_STATUS_OPTIONS: RecordStatus[] = [
  'Mới tạo',
  'Đang xử lý',
  'Chờ duyệt',
  'Hoàn thành',
  'Tạm dừng',
];

export const PRIORITY_OPTIONS: PriorityLevel[] = ['Cao', 'Trung bình', 'Thấp'];

export const STATUS_COLORS: Record<RecordStatus, string> = {
  'Mới tạo': '#64748B',
  'Đang xử lý': '#1D4ED8',
  'Chờ duyệt': '#D97706',
  'Hoàn thành': '#16A34A',
  'Tạm dừng': '#DC2626',
};

const PRIORITY_WEIGHT: Record<PriorityLevel, number> = {
  Cao: 3,
  'Trung bình': 2,
  Thấp: 1,
};

const STATUS_WEIGHT: Record<RecordStatus, number> = {
  'Mới tạo': 1,
  'Đang xử lý': 2,
  'Chờ duyệt': 3,
  'Tạm dừng': 4,
  'Hoàn thành': 5,
};

/**
 * Chuẩn hóa chuỗi ngày YYYY-MM-DD tại thời điểm 00:00:00 UTC để tính toán chênh lệch ngày chính xác
 */
export function parseIsoDateToUtcMs(isoDate: string): number {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return NaN;
  }
  return Date.UTC(parts[0], parts[1] - 1, parts[2]);
}

export function getTodayIsoDate(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Trả về số ngày còn lại cho đến hạn (âm nếu đã quá hạn)
 */
export function getDaysUntilDue(dueDate: string, referenceIsoDate: string): number {
  const dueMs = parseIsoDateToUtcMs(dueDate);
  const refMs = parseIsoDateToUtcMs(referenceIsoDate);
  if (Number.isNaN(dueMs) || Number.isNaN(refMs)) {
    return 0;
  }
  return Math.round((dueMs - refMs) / (1000 * 60 * 60 * 24));
}

export function isRecordOverdue(record: WorkRecord, referenceIsoDate: string): boolean {
  if (record.status === 'Hoàn thành' || record.status === 'Tạm dừng') {
    return false;
  }
  return getDaysUntilDue(record.dueDate, referenceIsoDate) < 0;
}

export function isRecordDueSoon(
  record: WorkRecord,
  referenceIsoDate: string,
  daysThreshold = 7
): boolean {
  if (record.status === 'Hoàn thành' || record.status === 'Tạm dừng') {
    return false;
  }
  const diff = getDaysUntilDue(record.dueDate, referenceIsoDate);
  return diff >= 0 && diff <= daysThreshold;
}

export function computeDashboardStats(
  records: WorkRecord[],
  referenceIsoDate: string
): DashboardStats {
  let inProgress = 0;
  let completed = 0;
  let overdueCount = 0;
  let dueSoonCount = 0;

  for (const rec of records) {
    if (rec.status === 'Đang xử lý' || rec.status === 'Chờ duyệt') {
      inProgress += 1;
    }
    if (rec.status === 'Hoàn thành') {
      completed += 1;
    }
    if (isRecordOverdue(rec, referenceIsoDate)) {
      overdueCount += 1;
    } else if (isRecordDueSoon(rec, referenceIsoDate, 5) || (rec.priority === 'Cao' && rec.status !== 'Hoàn thành')) {
      dueSoonCount += 1;
    }
  }

  return {
    total: records.length,
    inProgress,
    completed,
    overdueOrAttention: overdueCount + dueSoonCount,
    overdueCount,
    dueSoonCount,
  };
}

export function computeDepartmentStats(
  records: WorkRecord[],
  departments: Department[]
): DepartmentStatItem[] {
  const map = new Map<string, DepartmentStatItem>();

  for (const dept of departments) {
    map.set(dept.name, {
      department: dept.name,
      shortName: dept.shortName,
      total: 0,
      completed: 0,
      inProgress: 0,
    });
  }

  for (const rec of records) {
    let entry = map.get(rec.department);
    if (!entry) {
      entry = {
        department: rec.department,
        shortName: rec.department,
        total: 0,
        completed: 0,
        inProgress: 0,
      };
      map.set(rec.department, entry);
    }
    entry.total += 1;
    if (rec.status === 'Hoàn thành') {
      entry.completed += 1;
    } else if (rec.status === 'Đang xử lý' || rec.status === 'Chờ duyệt') {
      entry.inProgress += 1;
    }
  }

  return Array.from(map.values());
}

export function computeStatusStats(records: WorkRecord[]): StatusStatItem[] {
  const counts = new Map<RecordStatus, number>();
  for (const status of RECORD_STATUS_OPTIONS) {
    counts.set(status, 0);
  }

  for (const rec of records) {
    counts.set(rec.status, (counts.get(rec.status) ?? 0) + 1);
  }

  return RECORD_STATUS_OPTIONS.map((status) => ({
    status,
    count: counts.get(status) ?? 0,
    color: STATUS_COLORS[status],
  }));
}

export function getUrgentRecords(
  records: WorkRecord[],
  referenceIsoDate: string,
  limit = 6
): WorkRecord[] {
  return records
    .filter((rec) => rec.status !== 'Hoàn thành' && rec.status !== 'Tạm dừng')
    .sort((a, b) => {
      const aOverdue = isRecordOverdue(a, referenceIsoDate) ? 1 : 0;
      const bOverdue = isRecordOverdue(b, referenceIsoDate) ? 1 : 0;
      if (aOverdue !== bOverdue) {
        return bOverdue - aOverdue;
      }
      const dateDiff = a.dueDate.localeCompare(b.dueDate);
      if (dateDiff !== 0) {
        return dateDiff;
      }
      return PRIORITY_WEIGHT[b.priority] - PRIORITY_WEIGHT[a.priority];
    })
    .slice(0, limit);
}

export function filterRecords(
  records: WorkRecord[],
  criteria: FilterCriteria
): WorkRecord[] {
  const query = criteria.searchQuery.trim().toLowerCase();

  return records.filter((rec) => {
    if (query) {
      const matchesCode = rec.recordCode.toLowerCase().includes(query);
      const matchesTitle = rec.title.toLowerCase().includes(query);
      const matchesAssignee = rec.assignee.toLowerCase().includes(query);
      if (!matchesCode && !matchesTitle && !matchesAssignee) {
        return false;
      }
    }

    if (criteria.department !== 'ALL' && rec.department !== criteria.department) {
      return false;
    }

    if (criteria.status !== 'ALL' && rec.status !== criteria.status) {
      return false;
    }

    if (criteria.dateFrom && rec.dueDate < criteria.dateFrom) {
      return false;
    }

    if (criteria.dateTo && rec.dueDate > criteria.dateTo) {
      return false;
    }

    return true;
  });
}

export function sortRecords(
  records: WorkRecord[],
  sortConfig: SortConfig
): WorkRecord[] {
  const sorted = [...records];
  const dir = sortConfig.direction === 'asc' ? 1 : -1;

  sorted.sort((a, b) => {
    let comparison = 0;
    switch (sortConfig.field) {
      case 'priority':
        comparison = PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
        break;
      case 'status':
        comparison = STATUS_WEIGHT[a.status] - STATUS_WEIGHT[b.status];
        break;
      case 'recordCode':
        comparison = a.recordCode.localeCompare(b.recordCode, 'vi');
        break;
      case 'title':
        comparison = a.title.localeCompare(b.title, 'vi');
        break;
      case 'department':
        comparison = a.department.localeCompare(b.department, 'vi');
        break;
      case 'assignee':
        comparison = a.assignee.localeCompare(b.assignee, 'vi');
        break;
      case 'startDate':
        comparison = a.startDate.localeCompare(b.startDate);
        break;
      case 'dueDate':
        comparison = a.dueDate.localeCompare(b.dueDate);
        break;
    }
    return comparison * dir;
  });

  return sorted;
}

export function paginateRecords<T>(
  items: T[],
  page: number,
  pageSize: number
): { items: T[]; totalPages: number; currentPage: number } {
  const safeSize = Math.max(1, pageSize);
  const totalPages = Math.max(1, Math.ceil(items.length / safeSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * safeSize;
  return {
    items: items.slice(start, start + safeSize),
    totalPages,
    currentPage,
  };
}

export function validateWorkRecord(
  values: WorkRecordFormValues,
  existingRecords: WorkRecord[],
  editingId?: string
): FormValidationErrors {
  const errors: FormValidationErrors = {};
  const trimmedCode = values.recordCode.trim();
  const trimmedTitle = values.title.trim();
  const trimmedAssignee = values.assignee.trim();

  if (!trimmedCode) {
    errors.recordCode = 'Vui lòng nhập mã hồ sơ/công việc.';
  } else if (trimmedCode.length < 3) {
    errors.recordCode = 'Mã hồ sơ phải có ít nhất 3 ký tự.';
  } else {
    const isDuplicate = existingRecords.some(
      (rec) =>
        rec.recordCode.trim().toLowerCase() === trimmedCode.toLowerCase() &&
        rec.id !== editingId
    );
    if (isDuplicate) {
      errors.recordCode = `Mã hồ sơ "${trimmedCode}" đã tồn tại trong hệ thống.`;
    }
  }

  if (!trimmedTitle) {
    errors.title = 'Vui lòng nhập tên nội dung/hồ sơ.';
  } else if (trimmedTitle.length < 5) {
    errors.title = 'Tên nội dung/hồ sơ phải có ít nhất 5 ký tự.';
  }

  if (!values.department.trim()) {
    errors.department = 'Vui lòng chọn đơn vị/bộ phận phụ trách.';
  }

  if (!trimmedAssignee) {
    errors.assignee = 'Vui lòng nhập họ tên người phụ trách.';
  }

  if (!values.startDate) {
    errors.startDate = 'Vui lòng chọn ngày bắt đầu.';
  }

  if (!values.dueDate) {
    errors.dueDate = 'Vui lòng chọn thời hạn hoàn thành.';
  } else if (values.startDate && values.dueDate < values.startDate) {
    errors.dueDate = 'Thời hạn hoàn thành không được nhỏ hơn ngày bắt đầu.';
  }

  return errors;
}

export function formatDateVN(isoDate: string): string {
  if (!isoDate) return '—';
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function generateNextRecordCode(records: WorkRecord[], year = 2026): string {
  const prefix = `HS-${year}-`;
  let maxSeq = 0;
  for (const rec of records) {
    if (rec.recordCode.startsWith(prefix)) {
      const seqStr = rec.recordCode.slice(prefix.length);
      const num = parseInt(seqStr, 10);
      if (!Number.isNaN(num) && num > maxSeq) {
        maxSeq = num;
      }
    }
  }
  return `${prefix}${String(maxSeq + 1).padStart(3, '0')}`;
}
