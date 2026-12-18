import { INITIAL_WORK_RECORDS } from '../data/mockData';
import type { WorkRecord } from '../types/types';

const STORAGE_KEY = 'internal_plan_records_v1';

export function loadWorkRecords(): WorkRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_WORK_RECORDS));
      return INITIAL_WORK_RECORDS;
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return INITIAL_WORK_RECORDS;
    }
    return parsed as WorkRecord[];
  } catch {
    return INITIAL_WORK_RECORDS;
  }
}

export function saveWorkRecords(records: WorkRecord[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Bỏ qua lỗi quota trong môi trường hạn chế
  }
}

export function resetWorkRecordsToSample(): WorkRecord[] {
  saveWorkRecords(INITIAL_WORK_RECORDS);
  return INITIAL_WORK_RECORDS;
}
