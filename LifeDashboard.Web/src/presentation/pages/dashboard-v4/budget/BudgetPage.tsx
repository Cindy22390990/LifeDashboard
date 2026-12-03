import { useCallback, useEffect } from 'react';
import { useBudgetRadarStore } from '../../../../application/stores/budgetRadarStore';
import { formatSensitiveMoney } from '../../../../i18n/formatters';
import { DashboardCard } from '../../../components/dashboard-v4/common/DashboardCard';
import { MetricCard } from '../../../components/dashboard-v4/common/MetricCard';
import { ProgressBar } from '../../../components/dashboard-v4/common/ProgressBar';
import { FeaturePageHeader } from '../../../components/dashboard-v4/common/FeaturePageHeader';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';

export function BudgetPage() {
  const radarState = useBudgetRadarStore((state) => state.radarState);
  const loading = useBudgetRadarStore((state) => state.loading);
  const error = useBudgetRadarStore((state) => state.error);
  const fetchRadar = useBudgetRadarStore((state) => state.fetchRadar);
  const isAmountHidden = usePrivacyDisplayStore((state) => state.isAmountHidden);

  const loadRadar = useCallback(async () => {
    const date = new Date();
    const currentDate = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-');

    try {
      await fetchRadar(currentDate);
    } catch {
      // The store records the error displayed by this page.
    }
  }, [fetchRadar]);

  useEffect(() => {
    void loadRadar();
  }, [loadRadar]);

  const isLoading = loading || (!radarState && !error);
  const isEmpty = radarState
    && radarState.totalLivingBudget === 0
    && radarState.remainingLivingBudget === 0
    && radarState.todaySpent === 0
    && radarState.todayRemaining === 0
    && radarState.uncategorizedExpenseAmount === 0;
  const usagePercentage = radarState
    ? radarState.totalLivingBudget <= 0
      ? 0
      : (
        (radarState.totalLivingBudget - radarState.remainingLivingBudget)
        / radarState.totalLivingBudget
      ) * 100
    : null;
  const formatMoney = (amount: number) =>
    formatSensitiveMoney(amount, 'zh-TW', isAmountHidden);

  return (
    <main className="v4-feature-page">
      <FeaturePageHeader
        description="普通記帳模式為預設；此頁僅呈現既有 Budget Radar API 提供的真實摘要。"
        title="預算"
      />
      <div className="v4-feature-grid">
        <DashboardCard id="budget-mode" title="預算模式與週期">
          <p>
            <strong>普通記帳模式（預設）</strong>
          </p>
          <p role="status">
            生活預算模式的啟用設定尚未提供；本頁不會切換或保存預算模式。
          </p>
          <p role="status">
            發薪週期的起訖日期與月份切換尚未由 API 提供。下方 Radar 數據依今天所屬週期計算。
          </p>
          <p role="status">
            預期收入與固定支出明細尚未由 Radar API 回傳，因此不以估算數字呈現。
          </p>
        </DashboardCard>
        <DashboardCard id="budget-fund-breakdown" title="本期資金概覽">
          <div className="metric-card-grid">
            <MetricCard
              description="Radar API 尚未提供收入明細。"
              label="預期收入"
              value="—"
            />
            <MetricCard
              description="Radar API 尚未提供固定支出明細。"
              label="固定支出"
              value="—"
            />
            <MetricCard
              description="Radar 回傳的本期生活預算總額。"
              label="可支配生活預算"
              value={radarState
                ? formatMoney(radarState.totalLivingBudget)
                : '—'}
            />
            <MetricCard
              description="目前沒有可用的資金明細。"
              label="其他可用資金"
              value="—"
            />
          </div>
        </DashboardCard>
        <DashboardCard id="budget-overview" title="本期預算概覽">
          {isLoading ? (
            <p role="status">載入預算中…</p>
          ) : error ? (
            <div>
              <p role="alert">無法載入預算：{error}</p>
              <button onClick={() => void loadRadar()} type="button">
                重試
              </button>
            </div>
          ) : !radarState || isEmpty ? (
            <p role="status">尚無可用預算資料。</p>
          ) : (
            <>
              <div className="metric-card-grid">
                <MetricCard
                  label="本期生活預算"
                  value={formatMoney(radarState.totalLivingBudget)}
                />
                <MetricCard
                  label="已使用生活支出"
                  value={formatMoney(
                    radarState.totalLivingBudget - radarState.remainingLivingBudget,
                  )}
                />
                <MetricCard
                  label="剩餘生活預算"
                  value={formatMoney(radarState.remainingLivingBudget)}
                />
                <MetricCard
                  label="使用比例"
                  value={usagePercentage === null ? '—' : `${Math.round(usagePercentage)}%`}
                />
              </div>
              {usagePercentage !== null && (
                <ProgressBar label="預算使用比例" value={usagePercentage} />
              )}
              <h3>今日預算資訊</h3>
              <div className="metric-card-grid">
                <MetricCard
                  label="今日安全額度"
                  value={formatMoney(radarState.dailySafeLimit)}
                />
                <MetricCard
                  label="今日已花"
                  value={formatMoney(radarState.todaySpent)}
                />
                <MetricCard
                  label="今日剩餘"
                  value={formatMoney(radarState.todayRemaining)}
                />
                <MetricCard
                  label="剩餘天數"
                  value={`${radarState.remainingDays} 天`}
                />
              </div>
              {radarState.uncategorizedExpenseAmount > 0 ? (
                <p role="alert">
                  有未分類支出：
                  {' '}
                  {formatMoney(radarState.uncategorizedExpenseAmount)}
                </p>
              ) : (
                <p role="status">目前沒有未分類支出。</p>
              )}
            </>
          )}
        </DashboardCard>
        <DashboardCard id="category-budgets" title="分類預算進度">
          <p role="status">
            分類額度的讀取、設定與歷史建議目前尚無 API 支援；無法確認是否已有分類額度，因此不顯示假清單或建議。
          </p>
        </DashboardCard>
      </div>
    </main>
  );
}
