import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Eye,
  FileSpreadsheet,
  FolderOpen,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DEPARTMENTS } from '../data/mockData';
import type { WorkRecord } from '../types/types';
import {
  computeDashboardStats,
  computeDepartmentStats,
  computeStatusStats,
  formatDateVN,
  getDaysUntilDue,
  getTodayIsoDate,
  getUrgentRecords,
} from '../utils/recordLogic';
import { PriorityLabel, StatusLabel } from './StatusIndicator';

interface DashboardViewProps {
  records: WorkRecord[];
  onViewDetail: (record: WorkRecord) => void;
  onNavigateToRecords: () => void;
}

export function DashboardView({
  records,
  onViewDetail,
  onNavigateToRecords,
}: DashboardViewProps) {
  const todayIso = getTodayIsoDate();
  const stats = computeDashboardStats(records, todayIso);
  const departmentStats = computeDepartmentStats(records, DEPARTMENTS);
  const statusStats = computeStatusStats(records);
  const activeStatusStats = statusStats.filter((item) => item.count > 0);
  const urgentRecords = getUrgentRecords(records, todayIso, 6);

  const completionRate =
    stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* 4 Thẻ KPI tổng hợp */}
      <section aria-label="Chỉ số tổng hợp">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-500">Tổng số bản ghi</p>
                <p className="mt-2 font-display text-3xl font-bold tracking-tight text-slate-900 tabular-nums">
                  {stats.total}
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#F1F5F9] text-[#0F2C59]">
                <FolderOpen className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Tổng hợp toàn bộ {DEPARTMENTS.length} đơn vị trực thuộc
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-500">Đang xử lý</p>
                <p className="mt-2 font-display text-3xl font-bold tracking-tight text-[#1E3A8A] tabular-nums">
                  {stats.inProgress}
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1E3A8A]">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500">
              Bao gồm hồ sơ đang thực hiện và chờ duyệt
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-500">Đã hoàn thành</p>
                <p className="mt-2 font-display text-3xl font-bold tracking-tight text-[#15803D] tabular-nums">
                  {stats.completed}
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#ECFDF5] text-[#15803D]">
                <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500 tabular-nums">
              Tỷ lệ hoàn thành đạt {completionRate}% tổng số hồ sơ
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Quá hạn / Cần lưu ý
                </p>
                <p className="mt-2 font-display text-3xl font-bold tracking-tight text-[#B91C1C] tabular-nums">
                  {stats.overdueOrAttention}
                </p>
              </div>
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#FEF2F2] text-[#B91C1C]">
                <AlertTriangle className="h-5 w-5" aria-hidden="true" />
              </div>
            </div>
            <p className="mt-3 text-xs text-slate-500 tabular-nums">
              {stats.overdueCount} quá hạn · {stats.dueSoonCount} sắp đến hạn hoặc ưu tiên cao
            </p>
          </div>
        </div>
      </section>

      {/* Khu vực Biểu đồ thống kê */}
      <section aria-label="Biểu đồ thống kê" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Biểu đồ cột theo đơn vị/khối */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900">
                Thống kê hồ sơ theo Đơn vị / Khối
              </h2>
              <p className="mt-0.5 text-xs text-slate-500">
                So sánh tổng số kế hoạch được giao và số lượng đã hoàn thành
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#0F2C59]" aria-hidden="true" />
                Tổng số
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-[#16A34A]" aria-hidden="true" />
                Hoàn thành
              </span>
            </div>
          </div>

          <div className="mt-4 h-[290px] w-full">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart
                data={departmentStats}
                margin={{ top: 10, right: 12, left: -16, bottom: 4 }}
                barGap={6}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="shortName"
                  tick={{ fill: '#475569', fontSize: 12 }}
                  axisLine={{ stroke: '#CBD5E1' }}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fill: '#64748B', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  cursor={{ fill: '#F8FAFC' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#CBD5E1',
                    borderRadius: '8px',
                    fontSize: '12px',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                  }}
                  labelFormatter={(label, payload) => {
                    const first = payload?.[0]?.payload as { department?: string } | undefined;
                    return first?.department || String(label);
                  }}
                />
                <Bar
                  dataKey="total"
                  name="Tổng số hồ sơ"
                  fill="#0F2C59"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={32}
                />
                <Bar
                  dataKey="completed"
                  name="Đã hoàn thành"
                  fill="#16A34A"
                  radius={[4, 4, 0, 0]}
                  maxBarSize={32}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Biểu đồ tròn phân bổ theo trạng thái */}
        <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-5">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Phân bổ theo Trạng thái
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Tỷ trọng xử lý hiện tại trên toàn bộ hồ sơ
            </p>
          </div>

          {records.length === 0 ? (
            <div className="flex h-[290px] items-center justify-center text-sm text-slate-500">
              Chưa có dữ liệu thống kê
            </div>
          ) : (
            <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row lg:flex-col xl:flex-row">
              <div className="h-[220px] w-full max-w-[220px] shrink-0">
                <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                  <PieChart>
                    <Pie
                      data={activeStatusStats}
                      dataKey="count"
                      nameKey="status"
                      cx="50%"
                      cy="50%"
                      innerRadius={54}
                      outerRadius={84}
                      paddingAngle={2}
                      stroke="#FFFFFF"
                      strokeWidth={2}
                    >
                      {activeStatusStats.map((entry) => (
                        <Cell key={entry.status} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderColor: '#CBD5E1',
                        borderRadius: '8px',
                        fontSize: '12px',
                      }}
                      formatter={(value, name) => [
                        `${value ?? 0} hồ sơ`,
                        String(name ?? ''),
                      ]}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="w-full flex-1 space-y-2.5">
                {statusStats.map((item) => {
                  const pct =
                    stats.total > 0 ? Math.round((item.count / stats.total) * 100) : 0;
                  return (
                    <div
                      key={item.status}
                      className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2 text-xs last:border-b-0 last:pb-0"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-xs"
                          style={{ backgroundColor: item.color }}
                          aria-hidden="true"
                        />
                        <span className="truncate font-medium text-slate-700">
                          {item.status}
                        </span>
                      </div>
                      <span className="shrink-0 font-mono-tabular text-slate-900">
                        {item.count} ({pct}%)
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Danh sách mục sắp đến hạn hoặc cần ưu tiên xử lý */}
      <section
        aria-label="Danh sách mục sắp đến hạn hoặc cần ưu tiên xử lý"
        className="rounded-xl border border-slate-200 bg-white"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900">
              Mục sắp đến hạn &amp; cần ưu tiên xử lý
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Sắp xếp theo mức độ quá hạn, thời hạn gần nhất và độ ưu tiên công việc
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigateToRecords}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-[#0F2C59] transition-colors hover:bg-slate-50 whitespace-nowrap"
          >
            <span>Xem tất cả hồ sơ</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {urgentRecords.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <FileSpreadsheet className="h-9 w-9 text-slate-300" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-slate-700">
              Không có hồ sơ nào quá hạn hoặc đang chờ xử lý gấp
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Toàn bộ kế hoạch công việc đang trong trạng thái hoàn thành hoặc ổn định.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {urgentRecords.map((rec) => {
              const diffDays = getDaysUntilDue(rec.dueDate, todayIso);
              let deadlineText = `Còn ${diffDays} ngày`;
              let deadlineClass = 'text-slate-600';

              if (diffDays < 0) {
                deadlineText = `Quá hạn ${Math.abs(diffDays)} ngày`;
                deadlineClass = 'font-semibold text-[#B91C1C]';
              } else if (diffDays === 0) {
                deadlineText = 'Đến hạn hôm nay';
                deadlineClass = 'font-semibold text-[#B45309]';
              } else if (diffDays <= 3) {
                deadlineText = `Còn ${diffDays} ngày`;
                deadlineClass = 'font-medium text-[#B45309]';
              }

              return (
                <div
                  key={rec.id}
                  className="flex flex-col justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-slate-50/70 md:flex-row md:items-center"
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {rec.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                      <span className="font-mono-tabular font-medium text-[#0F2C59]">
                        {rec.recordCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{rec.department}</span>
                      <span aria-hidden="true">·</span>
                      <span>Phụ trách: {rec.assignee}</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 md:justify-end">
                    <div className="text-left md:text-right">
                      <p className={`text-xs tabular-nums ${deadlineClass}`}>
                        {deadlineText}
                      </p>
                      <p className="text-[11px] text-slate-500 tabular-nums">
                        Hạn: {formatDateVN(rec.dueDate)}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <PriorityLabel priority={rec.priority} />
                      <StatusLabel status={rec.status} />
                      <button
                        type="button"
                        onClick={() => onViewDetail(rec)}
                        aria-label={`Xem chi tiết ${rec.recordCode}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-[#0F2C59]"
                      >
                        <Eye className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
