import './DashboardInsights.css';
import './DashboardShared.css';

export interface DashboardInsightCategoryViewModel {
  id: string;
  name: string;
  expenseDisplay: string;
}

export type DashboardInsightsStatus = 'loading' | 'error' | 'empty' | 'success';

interface DashboardInsightsProps {
  status: DashboardInsightsStatus;
  periodLabel: string;
  incomeDisplay: string;
  totalExpenseDisplay: string;
  categories: DashboardInsightCategoryViewModel[];
  errorMessage: string;
}

export function DashboardInsights({
  status,
  periodLabel,
  incomeDisplay,
  totalExpenseDisplay,
  categories,
  errorMessage,
}: DashboardInsightsProps) {
  return (
    <section className="v4-dashboard-section" aria-labelledby="v4-dashboard-insights-title">
      <div className="v4-dashboard-section__heading">
        <div>
          <p>本月報表</p>
          <h2 id="v4-dashboard-insights-title">收支摘要</h2>
        </div>
      </div>
      {status === 'loading' ? (
        <p className="v4-dashboard-loading" role="status">載入中</p>
      ) : status === 'error' ? (
        <p className="v4-dashboard-loading" role="alert">
          {errorMessage}
        </p>
      ) : status === 'empty' ? (
        <p className="v4-dashboard-loading" role="status">尚無月報資料</p>
      ) : (
        <div className="v4-dashboard-insight">
          <span aria-hidden="true">▤</span>
          <div>
            <strong>{periodLabel}</strong>
            <p>
              收入 {incomeDisplay}
              {' · 支出 '}
              {totalExpenseDisplay}
            </p>
            <p>
              主要支出分類：
              {' '}
              {categories.length > 0
                ? categories.map((category) => (
                    <span key={category.id}>
                      {category.name} · {category.expenseDisplay}
                    </span>
                  ))
                : '尚無分類支出'}
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
