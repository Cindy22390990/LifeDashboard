import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { DashboardCard } from '../../../components/dashboard-v4/common/DashboardCard';
import { FeaturePageHeader } from '../../../components/dashboard-v4/common/FeaturePageHeader';
import { MetricCard } from '../../../components/dashboard-v4/common/MetricCard';
import { useReportStore } from '../../../../application/stores/reportStore';
import { formatSensitiveMoney } from '../../../../i18n/formatters';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';
import './ReportsPage.css';

interface ReportPeriod {
  year: number;
  month: number;
}

function getCurrentPeriod(): ReportPeriod {
  const now = new Date();

  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
  };
}

export function ReportsPage() {
  const [period, setPeriod] = useState(getCurrentPeriod);
  const report = useReportStore((state) => state.report);
  const isLoading = useReportStore((state) => state.isLoading);
  const error = useReportStore((state) => state.error);
  const fetchMonthlyReport = useReportStore((state) => state.fetchMonthlyReport);
  const isAmountHidden = usePrivacyDisplayStore((state) => state.isAmountHidden);
  const { i18n } = useTranslation();
  const locale = i18n.resolvedLanguage ?? i18n.language;

  useEffect(() => {
    void fetchMonthlyReport(period.year, period.month).catch(() => undefined);
  }, [fetchMonthlyReport, period.month, period.year]);

  const isCurrentReport =
    report?.year === period.year && report.month === period.month;
  const isReportLoading = isLoading || (!error && !isCurrentReport);
  const expenseCategories = useMemo(
    () =>
      (isCurrentReport ? report.categories : [])
        .filter((category) => category.expense > 0)
        .sort((left, right) => right.expense - left.expense),
    [isCurrentReport, report],
  );
  const currentPeriod = getCurrentPeriod();
  const isSelectedPeriodCurrent =
    period.year === currentPeriod.year && period.month === currentPeriod.month;

  const changeMonth = (offset: number) => {
    const nextMonth = new Date(period.year, period.month - 1 + offset, 1);
    setPeriod({
      year: nextMonth.getFullYear(),
      month: nextMonth.getMonth() + 1,
    });
  };

  const retry = () => {
    void fetchMonthlyReport(period.year, period.month).catch(() => undefined);
  };

  const hasReportData = isCurrentReport && (
    report.totalIncome !== 0 ||
    report.totalExpense !== 0 ||
    report.categories.length > 0
  );

  return (
    <main
      aria-busy={isReportLoading}
      className="v4-feature-page v4-reports-page"
    >
      <FeaturePageHeader
        description="依月份檢視收入、支出、結餘與支出分類。"
        title="報表"
      />

      <div className="v4-feature-grid">
        <DashboardCard id="reports-period" title="報表月份">
          <div
            aria-label="切換報表月份"
            className="v4-reports-period"
            role="group"
          >
            <button
              aria-label="上個月"
              className="filter-chip"
              disabled={isReportLoading}
              onClick={() => changeMonth(-1)}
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
              disabled={isReportLoading || isSelectedPeriodCurrent}
              onClick={() => changeMonth(1)}
              type="button"
            >
              下個月
            </button>
            <button
              className="filter-chip"
              disabled={isReportLoading || isSelectedPeriodCurrent}
              onClick={() => setPeriod(currentPeriod)}
              type="button"
            >
              回到本月
            </button>
          </div>
        </DashboardCard>

        {error ? (
          <section aria-labelledby="reports-error-title" className="v4-reports-state" role="alert">
            <h2 id="reports-error-title">無法載入月報</h2>
            <p>{error}</p>
            <button
              className="filter-chip"
              disabled={isLoading}
              onClick={retry}
              type="button"
            >
              重試
            </button>
          </section>
        ) : isReportLoading ? (
          <p className="v4-reports-state" role="status">正在載入月報…</p>
        ) : report && isCurrentReport ? (
          <>
            <DashboardCard
              id="reports-summary"
              title={`${period.year} 年 ${period.month} 月摘要`}
            >
              <div className="metric-card-grid">
                <MetricCard
                  label="收入"
                  value={formatSensitiveMoney(report.totalIncome, locale, isAmountHidden)}
                />
                <MetricCard
                  label="支出"
                  value={formatSensitiveMoney(report.totalExpense, locale, isAmountHidden)}
                />
                <MetricCard
                  label="結餘"
                  value={formatSensitiveMoney(report.balance, locale, isAmountHidden)}
                />
              </div>
            </DashboardCard>

            <DashboardCard id="reports-categories" title="支出分類">
              {expenseCategories.length === 0 ? (
                <p className="v4-reports-state">
                  {hasReportData ? '本月尚無支出分類資料。' : '本月尚無報表資料。'}
                </p>
              ) : (
                <div className="v4-reports-table-wrap">
                  <table className="v4-reports-table">
                    <thead>
                      <tr>
                        <th scope="col">分類</th>
                        <th scope="col">支出金額</th>
                        <th scope="col">佔比</th>
                      </tr>
                    </thead>
                    <tbody>
                      {expenseCategories.map((category, index) => {
                        const percentage = report.totalExpense > 0
                          ? Math.round((category.expense / report.totalExpense) * 100)
                          : 0;

                        return (
                          <tr
                            key={category.categoryId ?? `${category.categoryName}-${index}`}
                          >
                            <th scope="row">{category.categoryName}</th>
                            <td>
                              {formatSensitiveMoney(category.expense, locale, isAmountHidden)}
                            </td>
                            <td>{percentage}%</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </DashboardCard>
          </>
        ) : null}
      </div>
    </main>
  );
}
