import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { DashboardCard } from '../../../../components/dashboard-v4/common/DashboardCard';
import type { AccountBalanceTrendViewModel } from '../types/reportViewModels';
import './ReportsState.css';
import './AccountBalanceTrendCard.css';

interface AccountBalanceTrendCardProps {
  trend: readonly AccountBalanceTrendViewModel[];
  emptyMessage: string;
  formatMoney: (value: number) => string;
}

export function AccountBalanceTrendCard({
  trend,
  emptyMessage,
  formatMoney,
}: AccountBalanceTrendCardProps) {
  return (
    <DashboardCard id="reports-account-balance-trend" title="帳戶餘額趨勢">
      {trend.length ? (
        <>
          <div
            aria-label="帳戶餘額趨勢圖"
            className="v4-reports-account-balance-chart"
            role="img"
          >
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={trend}
                margin={{ top: 8, right: 12, left: 0, bottom: 8 }}
              >
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
                  dataKey="dateLabel"
                />
                <YAxis tickFormatter={formatMoney} />
                <Tooltip
                  formatter={(value) =>
                    formatMoney(
                      typeof value === 'number' ? value : Number(value),
                    )
                  }
                />
                <Line
                  dataKey="totalBalance"
                  dot
                  name="帳戶餘額"
                  stroke="var(--color-primary)"
                  type="monotone"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
          <div className="v4-reports-account-balance-chart__values">
            {trend.map((point) => (
              <span key={point.date}>
                {point.dateLabel}
                {'：'}
                {point.balanceLabel}
              </span>
            ))}
          </div>
        </>
      ) : (
        <p className="v4-reports-state">{emptyMessage}</p>
      )}
    </DashboardCard>
  );
}
