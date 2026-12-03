import { useEffect } from 'react';
import { useReportStore } from '../../../../application/stores/reportStore';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';
import { formatSensitiveMoney } from '../../../../i18n/formatters';

export function DashboardInsights() {
  const report = useReportStore((state) => state.report);
  const isLoading = useReportStore((state) => state.isLoading);
  const error = useReportStore((state) => state.error);
  const fetchMonthlyReport = useReportStore((state) => state.fetchMonthlyReport);
  const isAmountHidden = usePrivacyDisplayStore((state) => state.isAmountHidden);

  useEffect(() => {
    const now = new Date();
    void fetchMonthlyReport(now.getFullYear(), now.getMonth() + 1).catch(() => {
      // The store records the error rendered below.
    });
  }, [fetchMonthlyReport]);

  const leadingExpenseCategory = report?.categories
    .filter((category) => category.expense > 0)
    .sort((a, b) => b.expense - a.expense)[0];

  return (
    <section className="v4-dashboard-section" aria-labelledby="v4-dashboard-insights-title">
      <div className="v4-dashboard-section__heading">
        <div>
          <p>本月報表</p>
          <h2 id="v4-dashboard-insights-title">收支摘要</h2>
        </div>
      </div>
      {isLoading || (!report && !error) ? (
        <p className="v4-dashboard-loading" role="status">載入中</p>
      ) : error ? (
        <p className="v4-dashboard-loading" role="alert">無法載入本月報表：{error}</p>
      ) : report ? (
        <div className="v4-dashboard-insight">
          <span aria-hidden="true">▤</span>
          <div>
            <strong>{report.year} 年 {report.month} 月</strong>
            <p>
              收入 {formatSensitiveMoney(report.totalIncome, 'zh-TW', isAmountHidden)}
              {' · 支出 '}
              {formatSensitiveMoney(report.totalExpense, 'zh-TW', isAmountHidden)}
            </p>
            <p>
              主要支出分類：
              {' '}
              {leadingExpenseCategory
                ? `${leadingExpenseCategory.categoryName} · ${formatSensitiveMoney(
                  leadingExpenseCategory.expense,
                  'zh-TW',
                  isAmountHidden,
                )}`
                : '尚無分類支出'}
            </p>
          </div>
        </div>
      ) : (
        <p className="v4-dashboard-loading" role="status">尚無月報資料</p>
      )}
    </section>
  );
}
