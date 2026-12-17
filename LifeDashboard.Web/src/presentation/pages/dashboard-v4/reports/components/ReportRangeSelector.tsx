import { DashboardCard } from '../../../../components/dashboard-v4/common/DashboardCard';
import type {
  ReportRangeOption,
  ReportRangeType,
} from '../types/reportViewModels';
import './ReportRangeSelector.css';

interface ReportRangeSelectorProps {
  rangeOptions: readonly ReportRangeOption[];
  rangeType: ReportRangeType;
  period: { year: number; month: number };
  isLoading: boolean;
  isError: boolean;
  isSelectedPeriodCurrent: boolean;
  canExport: boolean;
  onRangeChange: (rangeType: ReportRangeType) => void;
  onPreviousMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
  onExport: () => void;
}

export function ReportRangeSelector({
  rangeType,
  rangeOptions,
  period,
  isLoading,
  isError,
  isSelectedPeriodCurrent,
  canExport,
  onRangeChange,
  onPreviousMonth,
  onNextMonth,
  onToday,
  onExport,
}: ReportRangeSelectorProps) {
  return (
    <DashboardCard id="reports-period" title="報表區間與月份">
      <div
        aria-label="選擇報表日期範圍"
        className="v4-reports-range"
        role="group"
      >
        {rangeOptions.map((range) => (
          <button
            aria-pressed={rangeType === range.type}
            className={`filter-chip ${rangeType === range.type ? 'is-selected' : ''}`}
            disabled={isLoading}
            key={range.type}
            onClick={() => onRangeChange(range.type)}
            type="button"
          >
            {range.label}
          </button>
        ))}
      </div>
      <div
        aria-label="切換報表月份"
        className="v4-reports-period"
        role="group"
      >
        <button
          aria-label="上個月"
          className="filter-chip"
          disabled={isLoading}
          onClick={onPreviousMonth}
          type="button"
        >
          上個月
        </button>
        <time
          className="v4-reports-period__current"
          dateTime={`${period.year}-${String(period.month).padStart(2, '0')}`}
        >
          {period.year} 年 {period.month} 月
        </time>
        <button
          aria-label="下個月"
          className="filter-chip"
          disabled={isLoading || isSelectedPeriodCurrent}
          onClick={onNextMonth}
          type="button"
        >
          下個月
        </button>
        <button
          className="filter-chip"
          disabled={isLoading || isSelectedPeriodCurrent}
          onClick={onToday}
          type="button"
        >
          回到本月
        </button>
        <button
          className="filter-chip"
          disabled={isLoading || isError || !canExport}
          onClick={onExport}
          type="button"
        >
          匯出 CSV
        </button>
      </div>
    </DashboardCard>
  );
}
