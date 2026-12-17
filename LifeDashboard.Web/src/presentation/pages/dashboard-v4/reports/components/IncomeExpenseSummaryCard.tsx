import { DashboardCard } from '../../../../components/dashboard-v4/common/DashboardCard';
import { MetricCard } from '../../../../components/dashboard-v4/common/MetricCard';
import type { IncomeExpenseSummaryViewModel } from '../types/reportViewModels';
import './IncomeExpenseSummaryCard.css';

interface IncomeExpenseSummaryCardProps {
  summary: IncomeExpenseSummaryViewModel;
}

export function IncomeExpenseSummaryCard({
  summary,
}: IncomeExpenseSummaryCardProps) {
  return (
    <>
      <DashboardCard id="reports-summary" title={summary.title}>
        <div className="metric-card-grid">
          <MetricCard label="收入" value={summary.metrics.income} />
          <MetricCard label="支出" value={summary.metrics.expense} />
          <MetricCard label="結餘" value={summary.metrics.balance} />
          <MetricCard label="儲蓄率" value={summary.metrics.savingRate} />
        </div>
      </DashboardCard>

      <DashboardCard id="reports-income-expense" title="收入與支出對比">
        <div
          aria-label="收入與支出比較"
          className="v4-reports-comparison"
          role="group"
        >
          {summary.comparison.map((item) => (
            <div className="v4-reports-comparison__item" key={item.type}>
              <div className="v4-reports-comparison__heading">
                <span>{item.label}</span>
                <strong>{item.amount}</strong>
              </div>
              <div aria-hidden="true" className="v4-reports-comparison__track">
                <span
                  className={`v4-reports-comparison__bar v4-reports-comparison__bar--${item.type}`}
                  style={{ width: `${item.barWidth}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </DashboardCard>
    </>
  );
}
