import { useEffect } from 'react';
import { BottomNavigation } from '../components/dashboard-v4/common/BottomNavigation';
import { DashboardV4Navigation } from '../components/dashboard-v4/common/DashboardV4Navigation';
import { ApiError } from '../../api/dashboardV4/apiError';
import { useDashboardHomeQuery } from '../../hooks/dashboardV4/useDashboardHomeQuery';
import { useDashboardSummaryStore } from '../../application/stores/dashboardSummaryStore';
import { DashboardHero } from '../components/dashboard-v4/dashboard/DashboardHero';
import { DashboardSummaryCards } from '../components/dashboard-v4/dashboard/DashboardSummaryCards';
import { DashboardQuickActions } from '../components/dashboard-v4/dashboard/DashboardQuickActions';
import { DashboardRecentTransactions } from '../components/dashboard-v4/dashboard/DashboardRecentTransactions';
import { DashboardAccountsPreview } from '../components/dashboard-v4/dashboard/DashboardAccountsPreview';
import { DashboardGoalsPreview } from '../components/dashboard-v4/dashboard/DashboardGoalsPreview';
import { DashboardBudgetPreview } from '../components/dashboard-v4/dashboard/DashboardBudgetPreview';
import { DashboardInsights } from '../components/dashboard-v4/dashboard/DashboardInsights';
import { useTranslation } from 'react-i18next';
import './HomePage.css';

export default function HomePage() {
  const { t } = useTranslation();
  const { data, error, isError, isLoading, isFetching, refetch } =
    useDashboardHomeQuery();
  const {
    summary,
    loading: summaryLoading,
    error: summaryError,
    fetchDashboardSummary,
  } = useDashboardSummaryStore();

  useEffect(() => {
    void fetchDashboardSummary().catch(() => undefined);
  }, [fetchDashboardSummary]);

  return (
    <main className="v4-home" aria-busy={isLoading || summaryLoading}>
      <DashboardV4Navigation />
      <header className="v4-home__header">
        <h1>{t('dashboard.title')}</h1>
        <p>{t('dashboard.summary')}</p>
      </header>
      {isLoading && (
        <p className="v4-dashboard-loading" role="status">
          正在載入首頁資料…
        </p>
      )}
      {isError && (
        <section className="v4-home__error" role="alert">
          <h2>{t('dashboard.loadError')}</h2>
          <p>
            {error instanceof ApiError
              ? error.detail
              : t('dashboard.loadError')}
          </p>
          <button
            disabled={isFetching}
            onClick={() => void refetch()}
            type="button"
          >
            {t('common.retry')}
          </button>
        </section>
      )}
      {summaryLoading && (
        <p className="v4-dashboard-loading" role="status">
          正在載入財務摘要…
        </p>
      )}
      {summaryError && (
        <section className="v4-home__error" role="alert">
          <h2>無法載入財務摘要</h2>
          <p>{summaryError}</p>
          <button
            disabled={summaryLoading}
            onClick={() => void fetchDashboardSummary().catch(() => undefined)}
            type="button"
          >
            重試摘要
          </button>
        </section>
      )}
      <DashboardHero
        dateLabel={data?.businessDate.isoDate}
        remaining={data?.dailyRemaining}
        spentToday={data?.dailySpent}
        dailyLimit={data?.dailySpendingLimit}
      />
      <DashboardSummaryCards
        totalAssets={summary?.totalAssets}
        monthlyIncome={summary?.monthlyIncome}
        monthlyExpense={summary?.monthlyExpense}
        dailyRemaining={data?.dailyRemaining}
      />
      <DashboardQuickActions />
      <div className="v4-dashboard-layout">
        <div className="v4-dashboard-layout__main">
          <DashboardRecentTransactions />
          <DashboardInsights />
        </div>
        <div className="v4-dashboard-layout__side">
          <DashboardAccountsPreview />
          <DashboardGoalsPreview />
          <DashboardBudgetPreview />
        </div>
      </div>
      <BottomNavigation />
    </main>
  );
}
