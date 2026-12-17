import { DashboardCard } from '../../../../components/dashboard-v4/common/DashboardCard';
import type { DailyExpenseViewModel } from '../types/reportViewModels';
import './DailyExpenseTrendCard.css';
import './ReportsState.css';

interface DailyExpenseTrendCardProps {
  dailyExpenses: readonly DailyExpenseViewModel[];
  emptyMessage: string;
}

export function DailyExpenseTrendCard({
  dailyExpenses,
  emptyMessage,
}: DailyExpenseTrendCardProps) {
  return (
    <DashboardCard id="reports-daily-spending" title="每日支出趨勢">
      {dailyExpenses.length === 0 ? (
        <p className="v4-reports-state">{emptyMessage}</p>
      ) : (
        <div
          aria-label="每日支出趨勢"
          className="v4-reports-daily-trend"
          role="list"
        >
          {dailyExpenses.map((expense) => (
            <div
              className="v4-reports-daily-trend__item"
              key={expense.date}
              role="listitem"
            >
              <time
                className="v4-reports-daily-trend__date"
                dateTime={expense.date}
              >
                {expense.dateLabel}
              </time>
              <div
                aria-hidden="true"
                className="v4-reports-daily-trend__track"
              >
                <span
                  className="v4-reports-daily-trend__bar"
                  style={{ width: `${expense.barWidth}%` }}
                />
              </div>
              <strong className="v4-reports-daily-trend__amount">
                {expense.amountLabel}
              </strong>
            </div>
          ))}
        </div>
      )}
    </DashboardCard>
  );
}
