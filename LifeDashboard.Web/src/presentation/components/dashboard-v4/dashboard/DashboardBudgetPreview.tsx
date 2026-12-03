import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { formatSensitiveMoney } from '../../../../i18n/formatters';
import { useBudgetRadarStore } from '../../../../application/stores/budgetRadarStore';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';

export function DashboardBudgetPreview() {
  const radarState = useBudgetRadarStore((state) => state.radarState);
  const loading = useBudgetRadarStore((state) => state.loading);
  const error = useBudgetRadarStore((state) => state.error);
  const fetchRadar = useBudgetRadarStore((state) => state.fetchRadar);
  const isAmountHidden = usePrivacyDisplayStore((state) => state.isAmountHidden);

  useEffect(() => {
    const date = new Date();
    const currentDate = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-');

    void fetchRadar(currentDate).catch(() => {
      // The store records the error rendered below.
    });
  }, [fetchRadar]);

  const isLoading = loading || (!radarState && !error);
  const usagePercentage = radarState && radarState.totalLivingBudget > 0
    ? Math.min(
      100,
      Math.max(
        0,
        ((radarState.totalLivingBudget - radarState.remainingLivingBudget)
          / radarState.totalLivingBudget) * 100,
      ),
    )
    : 0;

  return (
    <section className="v4-dashboard-section" aria-labelledby="v4-dashboard-budget-title">
      <div className="v4-dashboard-section__heading">
        <div>
          <p>本期預算</p>
          <h2 id="v4-dashboard-budget-title">預算預覽</h2>
        </div>
        <Link to="/dashboard-v4/budget">查看預算</Link>
      </div>
      {isLoading ? (
        <p className="v4-dashboard-loading" role="status">載入中</p>
      ) : error ? (
        <p className="v4-dashboard-loading" role="alert">無法載入預算：{error}</p>
      ) : radarState && radarState.totalLivingBudget <= 0 ? (
        <p className="v4-dashboard-loading" role="status">尚無可用預算資料</p>
      ) : radarState ? (
        <div className="v4-dashboard-budget">
          <div>
            <span>剩餘生活預算</span>
            <strong>
              {formatSensitiveMoney(
                radarState.remainingLivingBudget,
                'zh-TW',
                isAmountHidden,
              )}
            </strong>
          </div>
          <div>
            <span>今日安全額度</span>
            <strong>
              {formatSensitiveMoney(
                radarState.dailySafeLimit,
                'zh-TW',
                isAmountHidden,
              )}
            </strong>
          </div>
          <div
            aria-valuemax={100}
            aria-valuemin={0}
            aria-valuenow={Math.round(usagePercentage)}
            className="v4-dashboard-progress"
            aria-label="本期預算使用進度"
            role="progressbar"
          >
            <span style={{ width: `${usagePercentage}%` }} />
          </div>
          <p>
            今日已花
            {' '}
            {formatSensitiveMoney(radarState.todaySpent, 'zh-TW', isAmountHidden)}
            {' · 今日剩餘 '}
            {formatSensitiveMoney(radarState.todayRemaining, 'zh-TW', isAmountHidden)}
            {' · 本期剩餘 '}
            {radarState.remainingDays}
            {' 天'}
          </p>
        </div>
      ) : null}
    </section>
  );
}
