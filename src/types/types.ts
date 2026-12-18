export type RecordStatus =
  | 'Mới tạo'
  | 'Đang xử lý'
  | 'Chờ duyệt'
  | 'Hoàn thành'
  | 'Tạm dừng';

export type PriorityLevel = 'Cao' | 'Trung bình' | 'Thấp';

export interface Department {
  id: string;
  code: string;
  name: string;
  shortName: string;
}

export interface WorkRecord {
  id: string;
  recordCode: string;
  title: string;
  department: string;
  assignee: string;
  startDate: string; // Định dạng ISO YYYY-MM-DD
  dueDate: string;   // Định dạng ISO YYYY-MM-DD
  status: RecordStatus;
  priority: PriorityLevel;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkRecordFormValues {
  recordCode: string;
  title: string;
  department: string;
  assignee: string;
  startDate: string;
  dueDate: string;
  status: RecordStatus;
  priority: PriorityLevel;
  notes: string;
}

export type FormValidationErrors = Partial<Record<keyof WorkRecordFormValues, string>>;

export interface FilterCriteria {
  searchQuery: string;
  department: string; // 'ALL' hoặc tên đơn vị
  status: RecordStatus | 'ALL';
  dateFrom: string;
  dateTo: string;
}

export type SortField =
  | 'recordCode'
  | 'title'
  | 'department'
  | 'assignee'
  | 'startDate'
  | 'dueDate'
  | 'status'
  | 'priority';

export type SortDirection = 'asc' | 'desc';

export interface SortConfig {
  field: SortField;
  direction: SortDirection;
}

export interface DashboardStats {
  total: number;
  inProgress: number;
  completed: number;
  overdueOrAttention: number;
  overdueCount: number;
  dueSoonCount: number;
}

export interface DepartmentStatItem {
  department: string;
  shortName: string;
  total: number;
  completed: number;
  inProgress: number;
}

export interface StatusStatItem {
  status: RecordStatus;
  count: number;
  color: string;
}

export type AppView = 'dashboard' | 'records';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}

/**
 * Kiểu dữ liệu ánh xạ trực tiếp từ bảng public.work_records trên Supabase (snake_case)
 */
export interface SupabaseWorkRecordRow {
  id: string;
  record_code: string;
  title: string;
  department_id: string | null;
  department_name: string;
  assignee: string;
  start_date: string;
  due_date: string;
  status: RecordStatus;
  priority: PriorityLevel;
  notes: string;
  created_at: string;
  updated_at: string;
}
