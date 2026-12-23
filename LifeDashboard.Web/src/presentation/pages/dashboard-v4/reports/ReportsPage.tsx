import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { FeaturePageHeader } from '../../../components/dashboard-v4/common/FeaturePageHeader';
import { useDashboardReportRangeQuery } from './hooks/useDashboardReportRangeQuery';
import { useAccountBalanceTrendQuery } from './hooks/useAccountBalanceTrendQuery';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';
import {
  REPORT_PERIODS,
  REPORT_RANGE_TYPES,
  type ReportRangeType,
} from './constants/reportPeriods';
import {
  formatReportCsvFilename,
  formatQueryDate,
  formatReportEmptyPeriodLabel,
  formatReportMoney,
} from './utils/reportFormatters';
import {
  getExpenseCategories,
  getHasReportData,
  getCurrentPeriod,
  hasCategoryPercentageData,
} from './utils/reportCalculations';
import {
  toAccountBalanceTrendChartData,
  toCategoryBreakdownChartData,
  toDailyExpenseChartData,
  toIncomeExpenseChartData,
} from './mappers/reportMappers';
import {
  buildMonthlyReportCsv,
  downloadReportCsv,
} from './utils/reportCsv';
import { ReportRangeSelector } from './components/ReportRangeSelector';
import { IncomeExpenseSummaryCard } from './components/IncomeExpenseSummaryCard';
import { DailyExpenseTrendCard } from './components/DailyExpenseTrendCard';
import { CategoryPercentageCard } from './components/CategoryPercentageCard';
import { AccountBalanceTrendCard } from './components/AccountBalanceTrendCard';
import { CategoryBreakdownCard } from './components/CategoryBreakdownCard';
import './ReportsPage.css';
import './components/ReportsState.css';

export function ReportsPage() {
  const [selectedDate, setSelectedDate] = useState(() => new Date());
  const [rangeType, setRangeType] = useState<ReportRangeType>(
    REPORT_RANGE_TYPES.Month,
  );
  const period = getCurrentPeriod(selectedDate);
  const dateQueryValue = formatQueryDate(selectedDate);
  const reportQuery = useDashboardReportRangeQuery(rangeType, dateQueryValue);
  const accountBalanceTrendQuery = useAccountBalanceTrendQuery(
    rangeType,
    dateQueryValue,
  );
  const report = reportQuery.data;
  const isReportLoading = reportQuery.isFetching;
  const isAmountHidden = usePrivacyDisplayStore((state) => state.isAmountHidden);
  const { i18n } = useTranslation();
  const locale = i18n.resolvedLanguage ?? i18n.language;

  const expenseCategories = getExpenseCategories(report?.categories);
  const currentPeriod = getCurrentPeriod(new Date());
  const isSelectedPeriodCurrent =
    period.year === currentPeriod.year && period.month === currentPeriod.month;

  const changeMonth = (offset: number) => {
    const nextMonth = new Date(period.year, period.month - 1 + offset, 1);
    const today = new Date();
    const isCurrentMonth =
      nextMonth.getFullYear() === today.getFullYear()
      && nextMonth.getMonth() === today.getMonth();
    // 回到本月時用今天，否則「本週」會變成 1 號那一週。
    setSelectedDate(isCurrentMonth ? today : nextMonth);
  };

  const retry = () => {
    void reportQuery.refetch();
  };
  const hasReportData = getHasReportData(report);
  const summary = report
    ? toIncomeExpenseChartData(
        report,
        rangeType,
        period,
        locale,
      )
    : undefined;
  const dailyExpenses = report
    ? toDailyExpenseChartData(
        report.dailyExpenses,
        locale,
      )
    : [];
  const categories = report
    ? toCategoryBreakdownChartData(
        expenseCategories,
        report.totalExpense,
        locale,
      )
    : [];
  const accountBalanceTrend = toAccountBalanceTrendChartData(
    accountBalanceTrendQuery.data,
    locale,
    isAmountHidden,
  );
  const emptyPeriodLabel = formatReportEmptyPeriodLabel(rangeType);

  const exportCsv = () => {
    if (!report || !hasReportData) {
      return;
    }

    const csv = buildMonthlyReportCsv(report, expenseCategories);
    downloadReportCsv(csv, formatReportCsvFilename(report));
  };

  return (
    <main
      aria-busy={isReportLoading}
      className="v4-feature-page v4-reports-page"
    >
      <FeaturePageHeader
        description="依日期區間檢視收入、支出、結餘與支出分類。"
        title="報表"
      />

      <div className="v4-feature-grid">
        <ReportRangeSelector
          canExport={Boolean(report) && hasReportData}
          isError={reportQuery.isError}
          isLoading={reportQuery.isFetching}
          isSelectedPeriodCurrent={isSelectedPeriodCurrent}
          onExport={exportCsv}
          onNextMonth={() => changeMonth(1)}
          onPreviousMonth={() => changeMonth(-1)}
          onRangeChange={setRangeType}
          onToday={() => setSelectedDate(new Date())}
          period={period}
          rangeOptions={REPORT_PERIODS}
          rangeType={rangeType}
        />

        {isReportLoading ? (
          <p className="v4-reports-state" role="status">正在載入報表…</p>
        ) : reportQuery.isError ? (
          <section aria-labelledby="reports-error-title" className="v4-reports-state" role="alert">
            <h2 id="reports-error-title">無法載入報表</h2>
            <p>{reportQuery.error.detail}</p>
            <button
              className="filter-chip"
              disabled={reportQuery.isFetching}
              onClick={retry}
              type="button"
            >
              重試
            </button>
          </section>
        ) : report ? (
          <>
            {summary && <IncomeExpenseSummaryCard summary={summary} />}
            <DailyExpenseTrendCard
              dailyExpenses={dailyExpenses}
              emptyMessage={`${emptyPeriodLabel}沒有支出資料`}
            />
            <CategoryPercentageCard
              categories={categories}
              emptyMessage={`${emptyPeriodLabel}尚無分類支出資料`}
              isEmpty={!hasCategoryPercentageData(report.totalExpense, categories)}
            />
            <AccountBalanceTrendCard
              formatMoney={(value) =>
                formatReportMoney(value, locale, isAmountHidden)
              }
              emptyMessage="暫無帳戶餘額資料"
              trend={accountBalanceTrend}
            />
            <CategoryBreakdownCard
              categories={categories}
              emptyMessage={
                hasReportData
                  ? `${emptyPeriodLabel}尚無支出分類資料。`
                  : `${emptyPeriodLabel}尚無報表資料。`
              }
            />
          </>
        ) : null}
      </div>
    </main>
  );
}
