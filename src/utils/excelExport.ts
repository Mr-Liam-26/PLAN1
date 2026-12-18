import * as XLSX from 'xlsx';
import type { WorkRecord } from '../types/types';
import { formatDateVN, getTodayIsoDate } from './recordLogic';

export function exportRecordsToExcel(records: WorkRecord[]): { fileName: string; count: number } {
  const rows = records.map((rec, index) => ({
    STT: index + 1,
    'Mã hồ sơ': rec.recordCode,
    'Tên nội dung / Hồ sơ': rec.title,
    'Đơn vị phụ trách': rec.department,
    'Người phụ trách': rec.assignee,
    'Ngày bắt đầu': formatDateVN(rec.startDate),
    'Thời hạn hoàn thành': formatDateVN(rec.dueDate),
    'Trạng thái': rec.status,
    'Mức độ ưu tiên': rec.priority,
    'Ghi chú chi tiết': rec.notes || '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 6 },
    { wch: 15 },
    { wch: 48 },
    { wch: 28 },
    { wch: 22 },
    { wch: 15 },
    { wch: 18 },
    { wch: 15 },
    { wch: 15 },
    { wch: 44 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'DanhSachHoSo');

  const today = getTodayIsoDate();
  const fileName = `BaoCao_KeHoach_HoSo_${today}.xlsx`;
  XLSX.writeFile(workbook, fileName);

  return { fileName, count: records.length };
}
