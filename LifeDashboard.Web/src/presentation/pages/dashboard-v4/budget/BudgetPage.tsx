import { useState } from 'react';
import { formatCurrency } from '../../../../i18n/formatters';
import { useBudgetRadarReadQuery } from '../../../../hooks/dashboardV4/useBudgetRadarReadQuery';
import { useLivingBudgetQuery } from '../../../../hooks/dashboardV4/useLivingBudget';
import { DashboardCard } from '../../../components/dashboard-v4/common/DashboardCard';
import { MetricCard } from '../../../components/dashboard-v4/common/MetricCard';
import { FeaturePageHeader } from '../../../components/dashboard-v4/common/FeaturePageHeader';
import { CategoryLimitsCard } from './CategoryLimitsCard';
import { LivingBudgetDialog } from './LivingBudgetDialog';
import { LivingBudgetOverview } from './LivingBudgetOverview';
import './BudgetPage.css';

function shiftDate(date: string, days: number) {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day + days)).toISOString().slice(0, 10);
}

export function BudgetPage() {
  // null 代表檢視本期。
  const [viewedDate, setViewedDate] = useState<string | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const date = new Date();
  const currentDate = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
  const periodDate = viewedDate ?? currentDate;
  const livingQuery = useLivingBudgetQuery(currentDate, periodDate);
  const living = livingQuery.data;
  const budgetRadarQuery = useBudgetRadarReadQuery(currentDate);
  const radarState = budgetRadarQuery.data;
  const error = budgetRadarQuery.error?.detail;
  const isLoading = budgetRadarQuery.isLoading;
  const isEmpty = radarState
    && radarState.recordedIncome === 0
    && radarState.fixedCommitmentTotal === 0
    && radarState.periodLivingExpense === 0
    && radarState.todaySpent === 0
    && radarState.uncategorizedExpenseAmount === 0
    && radarState.uncategorizedExpenseCount === 0
    && radarState.activeFixedCommitments.length === 0
    && (radarState.goalPurchaseExpenseTotal === null
      || radarState.goalPurchaseExpenseTotal === 0)
    && (radarState.goalPurchaseCount === null
      || radarState.goalPurchaseCount === 0);
  const formatMoney = (amount: number) =>
    formatCurrency(amount, 'zh-TW');

  return (
    <main className="v4-feature-page">
      <FeaturePageHeader
        description="掌握本期的生活預算、每日安全額度與分類額度。"
        title="預算"
      />
      {livingQuery.isPending && <p role="status">載入生活預算中…</p>}
      {livingQuery.isError && (
        <div>
          <p role="alert">無法載入生活預算：{livingQuery.error.detail}</p>
          <button onClick={() => void livingQuery.refetch()} type="button">
            重新載入生活預算
          </button>
        </div>
      )}
      {living?.isEnabled && (
        <div className="budget-page__toolbar">
          <button
            aria-label="上一個預算週期"
            onClick={() => setViewedDate(shiftDate(living.periodStartDate, -1))}
            type="button"
          >
            ‹
          </button>
          <strong>
            {living.periodStartDate} ~ {living.periodEndDate}
            {living.isCurrentPeriod && '（本期）'}
          </strong>
          <button
            aria-label="下一個預算週期"
            disabled={living.isCurrentPeriod}
            onClick={() => setViewedDate(shiftDate(living.periodEndDate, 1))}
            type="button"
          >
            ›
          </button>
          <button onClick={() => setIsDialogOpen(true)} type="button">設定</button>
        </div>
      )}
      {living?.isEnabled && !living.isCurrentPeriod && (
        <p role="status">過去週期以目前設定的預期收入與預算上限計算。</p>
      )}
      {living?.isEnabled && living.uncategorizedCount > 0 && (
        <p role="alert">
          本期有 {living.uncategorizedCount} 筆未分類支出（共
          {' '}{formatMoney(living.uncategorizedAmount)}），可能影響分類額度的準確度。
        </p>
      )}
      <div className="v4-feature-grid">
        {living?.isEnabled && (
          <LivingBudgetOverview budget={living} formatMoney={formatMoney} />
        )}
        {!livingQuery.isPending && !living?.isEnabled && (
        <>
        <DashboardCard id="budget-mode" title="預算模式與週期">
          <p>
            <strong>普通記帳模式（預設）</strong>
          </p>
          <p role="status">
            啟用生活預算模式後，會依預期收入、固定支出與生活預算計算每日安全額度。
          </p>
          {living && (
            <button onClick={() => setIsDialogOpen(true)} type="button">
              開啟生活預算模式
            </button>
          )}
          <p role="status">
            本期週期：{radarState
              ? `${radarState.periodStartDate} ~ ${radarState.periodEndDate}`
              : '—'}
          </p>
          <p role="status">
            收入為週期內已記錄的收入交易，並非預期收入；不包含未配置的目標預留或計畫支出。
          </p>
        </DashboardCard>
        <DashboardCard id="budget-fund-breakdown" title="本期資金概覽">
          <div className="metric-card-grid">
            <MetricCard
              description="依週期內已記錄的收入交易加總。"
              label="已記錄收入"
              value={radarState ? formatMoney(radarState.recordedIncome) : '—'}
            />
            <MetricCard
              description="依本期有效的固定支出記錄加總；這是承諾金額，不代表已付款。"
              label="固定支出承諾額"
              value={radarState
                ? formatMoney(radarState.fixedCommitmentTotal)
                : '—'}
            />
            <MetricCard
              description="僅計入本期已記錄、非 Goal Purchase 且分類為生活的交易；未分類與 Goal Purchase 支出另列。"
              label="生活類已記錄支出"
              value={radarState ? formatMoney(radarState.periodLivingExpense) : '—'}
            />
            <MetricCard
              description="僅計入今日已記錄、非 Goal Purchase 且分類為生活的交易。"
              label="今日生活類已記錄支出"
              value={radarState ? formatMoney(radarState.todaySpent) : '—'}
            />
          </div>
        </DashboardCard>
        <DashboardCard id="budget-overview" title="本期預算概覽">
          {isLoading ? (
            <p role="status">載入預算中…</p>
          ) : error ? (
            <div>
              <p role="alert">無法載入預算：{error}</p>
              <button onClick={() => void budgetRadarQuery.refetch()} type="button">
                重試
              </button>
            </div>
          ) : !radarState || isEmpty ? (
            <p role="status">尚無可用預算資料。</p>
          ) : (
            <>
              <p role="status">
                普通記帳模式不顯示可支配餘額、每日安全額度或預算健康判斷。
              </p>
              <div className="metric-card-grid">
                {radarState.goalPurchaseExpenseTotal !== null && (
                  <MetricCard
                    description="依本期實際連結至購物目標的支出交易加總；不是目標預留金額。"
                    label="Goal Purchase 已記錄支出"
                    value={formatMoney(radarState.goalPurchaseExpenseTotal)}
                  />
                )}
                <MetricCard
                  label="剩餘週期天數"
                  value={`${radarState.remainingDays} 天`}
                />
              </div>
              {radarState.activeFixedCommitments.length > 0 && (
                <>
                  <h3>本期固定支出明細</h3>
                  <ul>
                    {radarState.activeFixedCommitments.map((commitment) => (
                      <li key={commitment.id}>
                        {commitment.name}：{formatMoney(commitment.monthlyAmount)}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {radarState.uncategorizedExpenseCount > 0 ? (
                <p role="alert">
                  有
                  {' '}
                  {radarState.uncategorizedExpenseCount}
                  {' '}
                  筆未分類支出（
                  {' '}
                  {formatMoney(radarState.uncategorizedExpenseAmount)}
                  ）
                </p>
              ) : (
                <p role="status">目前沒有未分類支出。</p>
              )}
            </>
          )}
        </DashboardCard>
        </>
        )}
        <CategoryLimitsCard
          currentDate={currentDate}
          formatMoney={formatMoney}
          livingLimit={living?.livingLimit ?? null}
          periodDate={periodDate}
        />
      </div>
      {isDialogOpen && living && (
        <LivingBudgetDialog
          budget={living}
          formatMoney={formatMoney}
          onClose={() => setIsDialogOpen(false)}
        />
      )}
    </main>
  );
}
