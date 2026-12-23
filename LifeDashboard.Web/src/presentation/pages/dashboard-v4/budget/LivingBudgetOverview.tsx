import type { LivingBudgetReadDto } from '../../../../api/dashboard-v4/dto/livingBudgetDto';
import { DashboardCard } from '../../../components/dashboard-v4/common/DashboardCard';
import { MetricCard } from '../../../components/dashboard-v4/common/MetricCard';

interface LivingBudgetOverviewProps {
  budget: LivingBudgetReadDto;
  formatMoney: (amount: number) => string;
}

export function LivingBudgetOverview({
  budget,
  formatMoney,
}: LivingBudgetOverviewProps) {
  const income = budget.expectedIncome ?? 0;
  const limit = budget.livingLimit ?? 0;
  const disposable = income - budget.fixedCommitmentTotal;
  const remaining = limit - budget.spent;
  const percent = limit > 0 ? Math.round((budget.spent / limit) * 100) : 0;

  return (
    <>
      <div className="living-budget__funnel">
        <DashboardCard id="living-budget-funnel" title="資金安全漏斗">
          <div className="metric-card-grid">
            <MetricCard label="預期收入" value={formatMoney(income)} />
            <MetricCard
              label="－ 固定支出"
              value={formatMoney(budget.fixedCommitmentTotal)}
            />
            <MetricCard label="＝ 可支配" value={formatMoney(disposable)} />
          </div>
          <p>本期生活預算上限：{formatMoney(limit)}</p>
          <p>
            其他可用資金：{formatMoney(disposable - limit)}
            （系統不限制用途，可自由運用、儲蓄或投資）
          </p>
        </DashboardCard>
      </div>
      <DashboardCard id="living-budget-progress" title="本期生活預算進度">
        <strong>
          {remaining >= 0
            ? `剩餘 ${formatMoney(remaining)} / ${formatMoney(limit)}`
            : `已超出 ${formatMoney(-remaining)} / ${formatMoney(limit)}`}
        </strong>
        <progress
          aria-label={`生活預算已使用 ${percent}%`}
          className="living-budget__progress"
          max={100}
          value={Math.min(percent, 100)}
        />
        <p>已使用：{formatMoney(budget.spent)}（{percent}%）</p>
        <p>計入生活、娛樂與未分類支出；不含購物目標與固定支出繳納。</p>
      </DashboardCard>
      {budget.todaySuggested !== null && budget.todaySpent !== null && (
        <div className="living-budget__today">
          <DashboardCard
            id="living-budget-today"
            title={`今日安全額度（剩餘 ${budget.remainingDays} 天）`}
          >
            <p>今日建議可花</p>
            <strong>{formatMoney(budget.todaySuggested)}</strong>
            <p>
              今日已花：{formatMoney(budget.todaySpent)}
              {' ｜ '}
              今日剩餘：{formatMoney(budget.todaySuggested - budget.todaySpent)}
            </p>
          </DashboardCard>
        </div>
      )}
    </>
  );
}
