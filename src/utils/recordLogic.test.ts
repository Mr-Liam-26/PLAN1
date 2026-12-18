import test from 'node:test';
import assert from 'node:assert/strict';
import { DEPARTMENTS, INITIAL_WORK_RECORDS } from '../data/mockData';
import {
  computeDashboardStats,
  computeDepartmentStats,
  computeStatusStats,
  filterRecords,
  formatDateVN,
  generateNextRecordCode,
  getUrgentRecords,
  isRecordOverdue,
  paginateRecords,
  sortRecords,
  validateWorkRecord,
} from './recordLogic';
import type { WorkRecordFormValues } from '../types/types';

const REF_DATE = '2026-12-17';

test('computeDashboardStats tính đúng các chỉ số KPI', () => {
  const stats = computeDashboardStats(INITIAL_WORK_RECORDS, REF_DATE);
  assert.equal(stats.total, 16);
  assert.equal(stats.completed, 4);
  assert.equal(stats.inProgress, 8); // 5 Đang xử lý + 3 Chờ duyệt
  assert.ok(stats.overdueCount >= 2); // rec-001 (12-12) và rec-004 (12-14)
  assert.equal(stats.overdueOrAttention, stats.overdueCount + stats.dueSoonCount);
});

test('isRecordOverdue bỏ qua hồ sơ Hoàn thành và Tạm dừng', () => {
  const completedLate = {
    ...INITIAL_WORK_RECORDS[5],
    dueDate: '2026-12-01',
    status: 'Hoàn thành' as const,
  };
  const pausedLate = {
    ...INITIAL_WORK_RECORDS[8],
    dueDate: '2026-12-01',
    status: 'Tạm dừng' as const,
  };
  assert.equal(isRecordOverdue(completedLate, REF_DATE), false);
  assert.equal(isRecordOverdue(pausedLate, REF_DATE), false);
  assert.equal(isRecordOverdue(INITIAL_WORK_RECORDS[0], REF_DATE), true);
});

test('computeDepartmentStats và computeStatusStats tổng hợp khớp tổng số bản ghi', () => {
  const deptStats = computeDepartmentStats(INITIAL_WORK_RECORDS, DEPARTMENTS);
  const totalFromDepts = deptStats.reduce((sum, item) => sum + item.total, 0);
  assert.equal(totalFromDepts, INITIAL_WORK_RECORDS.length);

  const statusStats = computeStatusStats(INITIAL_WORK_RECORDS);
  const totalFromStatuses = statusStats.reduce((sum, item) => sum + item.count, 0);
  assert.equal(totalFromStatuses, INITIAL_WORK_RECORDS.length);
});

test('filterRecords lọc chính xác theo từ khóa, đơn vị, trạng thái và ngày', () => {
  const bySearch = filterRecords(INITIAL_WORK_RECORDS, {
    searchQuery: 'HS-2026-003',
    department: 'ALL',
    status: 'ALL',
    dateFrom: '',
    dateTo: '',
  });
  assert.equal(bySearch.length, 1);
  assert.equal(bySearch[0].recordCode, 'HS-2026-003');

  const byDeptAndStatus = filterRecords(INITIAL_WORK_RECORDS, {
    searchQuery: '',
    department: 'Phòng Tài chính - Kế toán',
    status: 'Hoàn thành',
    dateFrom: '',
    dateTo: '',
  });
  assert.equal(byDeptAndStatus.length, 1);
  assert.equal(byDeptAndStatus[0].recordCode, 'HS-2026-012');

  const byDateRange = filterRecords(INITIAL_WORK_RECORDS, {
    searchQuery: '',
    department: 'ALL',
    status: 'ALL',
    dateFrom: '2026-12-25',
    dateTo: '2026-12-31',
  });
  assert.ok(byDateRange.every((r) => r.dueDate >= '2026-12-25' && r.dueDate <= '2026-12-31'));
});

test('sortRecords và paginateRecords sắp xếp và phân trang đúng', () => {
  const sortedAsc = sortRecords(INITIAL_WORK_RECORDS, {
    field: 'dueDate',
    direction: 'asc',
  });
  assert.ok(sortedAsc[0].dueDate <= sortedAsc[1].dueDate);

  const sortedPriorityDesc = sortRecords(INITIAL_WORK_RECORDS, {
    field: 'priority',
    direction: 'desc',
  });
  assert.equal(sortedPriorityDesc[0].priority, 'Cao');

  const page2 = paginateRecords(sortedAsc, 2, 5);
  assert.equal(page2.items.length, 5);
  assert.equal(page2.totalPages, 4);
  assert.equal(page2.currentPage, 2);
});

test('validateWorkRecord phát hiện thiếu trường, trùng mã và ngày không hợp lệ', () => {
  const emptyForm: WorkRecordFormValues = {
    recordCode: '',
    title: '',
    department: '',
    assignee: '',
    startDate: '',
    dueDate: '',
    status: 'Mới tạo',
    priority: 'Trung bình',
    notes: '',
  };
  const emptyErrors = validateWorkRecord(emptyForm, INITIAL_WORK_RECORDS);
  assert.ok(emptyErrors.recordCode);
  assert.ok(emptyErrors.title);
  assert.ok(emptyErrors.department);
  assert.ok(emptyErrors.assignee);
  assert.ok(emptyErrors.startDate);
  assert.ok(emptyErrors.dueDate);

  const duplicateForm: WorkRecordFormValues = {
    recordCode: 'hs-2026-001',
    title: 'Kiểm tra trùng mã hồ sơ',
    department: 'Phòng Kế hoạch - Tổng hợp',
    assignee: 'Nguyễn Văn A',
    startDate: '2026-12-10',
    dueDate: '2026-12-05',
    status: 'Mới tạo',
    priority: 'Cao',
    notes: '',
  };
  const dupErrors = validateWorkRecord(duplicateForm, INITIAL_WORK_RECORDS);
  assert.match(dupErrors.recordCode ?? '', /đã tồn tại/);
  assert.match(dupErrors.dueDate ?? '', /không được nhỏ hơn/);

  // Cho phép giữ nguyên mã của chính bản ghi đang sửa
  const editSameCodeErrors = validateWorkRecord(
    { ...duplicateForm, dueDate: '2026-12-20' },
    INITIAL_WORK_RECORDS,
    'rec-001'
  );
  assert.equal(Object.keys(editSameCodeErrors).length, 0);
});

test('getUrgentRecords, generateNextRecordCode và formatDateVN hoạt động đúng', () => {
  const urgent = getUrgentRecords(INITIAL_WORK_RECORDS, REF_DATE, 5);
  assert.equal(urgent.length, 5);
  assert.equal(urgent[0].recordCode, 'HS-2026-001');
  assert.equal(generateNextRecordCode(INITIAL_WORK_RECORDS, 2026), 'HS-2026-017');
  assert.equal(formatDateVN('2026-12-17'), '17/12/2026');
});
