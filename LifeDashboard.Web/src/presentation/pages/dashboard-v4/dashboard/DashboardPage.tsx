import { BottomNavigation } from '../../../components/dashboard-v4/common/BottomNavigation';
import { DashboardV4Navigation } from '../../../components/dashboard-v4/common/DashboardV4Navigation';
import { ApiError } from '../../../../api/dashboardV4/apiError';
import { formatDate, formatSensitiveMoney } from '../../../../i18n/formatters';
import { useAccountsReadQuery } from '../../../../hooks/dashboardV4/useAccountsReadQuery';
import { useBudgetRadarReadQuery } from '../../../../hooks/dashboardV4/useBudgetRadarReadQuery';
import { useDashboardHomeQuery } from '../../../../hooks/dashboardV4/useDashboardHomeQuery';
import { useDashboardMonthlyReportQuery } from '../../../../hooks/dashboardV4/useDashboardMonthlyReportQuery';
import { useDashboardSummaryQuery } from '../../../../hooks/dashboardV4/useDashboardSummaryQuery';
import { useGoalsReadQuery } from '../../../../hooks/dashboardV4/useGoalsReadQuery';
import { useTransactionsInfiniteQuery } from '../../../../hooks/dashboardV4/useTransactionsInfiniteQuery';
import { mapV4Transaction } from '../../../../mappers/dashboardV4';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';
import { DashboardHero } from './components/DashboardHero';
import { DashboardSummaryCards } from './components/DashboardSummaryCards';
import { DashboardQuickActions } from './components/DashboardQuickActions';
import { DashboardRecentTransactions } from './components/DashboardRecentTransactions';
import { DashboardAccountsPreview } from './components/DashboardAccountsPreview';
import { DashboardGoalsPreview } from './components/DashboardGoalsPreview';
import { DashboardInsights } from './components/DashboardInsights';
import {
  DashboardBudgetPreview,
  type DashboardBudgetPreviewData,
} from './components/DashboardBudgetPreview';
import { getDashboardAccountTypeLabel } from './utils/dashboardAccountCalculations';
import { calculateGoalProgress } from './utils/dashboardGoalCalculations';
import { getLeadingExpenseCategory } from './utils/dashboardInsightsCalculations';
import { flattenTransactionPages } from './utils/dashboardTransactionCalculations';
import { useTranslation } from 'react-i18next';
import type { DashboardSummaryCardViewModel } from './components/DashboardSummaryCards';
import './DashboardPage.css';
import './components/DashboardShared.css';

export default function DashboardPage() {
  const { t, i18n } = useTranslation();
  const dashboardLanguage = i18n.resolvedLanguage ?? i18n.language;
  const quickActions = [
    { label: '新增交易', detail: '前往交易頁新增一筆', to: '/dashboard-v4/transactions' },
    { label: '查看帳戶', detail: '資產與帳戶餘額', to: '/dashboard-v4/accounts' },
    { label: '檢視報表', detail: '本月收支與主要支出分類', to: '/dashboard-v4/reports' },
    { label: '管理預算', detail: '查看本期生活預算', to: '/dashboard-v4/budget' },
  ];
  const { data, error, isError, isLoading, isFetching, refetch } =
    useDashboardHomeQuery();
  const summaryQuery = useDashboardSummaryQuery();
  const date = new Date();
  const isAmountHidden = usePrivacyDisplayStore((state) => state.isAmountHidden);
  const toggleAmountVisibility = usePrivacyDisplayStore(
    (state) => state.toggleVisibility,
  );
  const heroDateTime = data?.businessDate.isoDate;
  const heroDateLabel = heroDateTime
    ? (
        <time dateTime={heroDateTime}>
          {formatDate(heroDateTime, dashboardLanguage, {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </time>
      )
    : '—';
  const heroRemainingLabel = data?.dailyRemaining === undefined
    ? '—'
    : formatSensitiveMoney(data.dailyRemaining, 'zh-TW', isAmountHidden);
  const heroSpentTodayLabel = data?.dailySpent === undefined
    ? '—'
    : formatSensitiveMoney(data.dailySpent, 'zh-TW', isAmountHidden);
  const heroDailyLimitLabel = data?.dailySpendingLimit === undefined
    ? '—'
    : formatSensitiveMoney(data.dailySpendingLimit, 'zh-TW', isAmountHidden);
  const summaryCards: DashboardSummaryCardViewModel[] = [
    {
      label: '總資產',
      value: summaryQuery.data?.totalAssets === undefined
        ? '—'
        : formatSensitiveMoney(summaryQuery.data.totalAssets, 'zh-TW', isAmountHidden),
      tone: 'primary',
    },
    {
      label: '本月收入',
      value: summaryQuery.data?.monthlyIncome === undefined
        ? '—'
        : formatSensitiveMoney(summaryQuery.data.monthlyIncome, 'zh-TW', isAmountHidden),
      tone: 'income',
    },
    {
      label: '本月支出',
      value: summaryQuery.data?.monthlyExpense === undefined
        ? '—'
        : formatSensitiveMoney(summaryQuery.data.monthlyExpense, 'zh-TW', isAmountHidden),
      tone: 'expense',
    },
    {
      label: '今日剩餘可花',
      value: data?.dailyRemaining === undefined
        ? '—'
        : heroRemainingLabel,
      tone: 'budget',
    },
  ];
  const currentDate = [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
  const monthlyReportQuery = useDashboardMonthlyReportQuery(
    date.getFullYear(),
    date.getMonth() + 1,
  );
  const monthlyReport = monthlyReportQuery.data;
  const leadingExpenseCategory = getLeadingExpenseCategory(
    monthlyReport?.categories ?? [],
  );
  const dashboardInsightCategories = leadingExpenseCategory
    ? [{
        id: leadingExpenseCategory.categoryId ?? leadingExpenseCategory.categoryName,
        name: leadingExpenseCategory.categoryName,
        expenseDisplay: formatSensitiveMoney(
          leadingExpenseCategory.expense,
          'zh-TW',
          isAmountHidden,
        ),
      }]
    : [];
  const dashboardInsightsStatus = monthlyReportQuery.isLoading
    ? 'loading'
    : monthlyReportQuery.isError
      ? 'error'
      : monthlyReport
        ? 'success'
        : 'empty';
  const dashboardInsightsErrorMessage = monthlyReportQuery.error
    ? `無法載入本月報表：${monthlyReportQuery.error.detail}`
    : '';
  const dashboardInsightsPeriodLabel = monthlyReport
    ? `${monthlyReport.year} 年 ${monthlyReport.month} 月`
    : '';
  const dashboardInsightsIncomeDisplay = monthlyReport
    ? formatSensitiveMoney(monthlyReport.totalIncome, 'zh-TW', isAmountHidden)
    : '';
  const dashboardInsightsExpenseDisplay = monthlyReport
    ? formatSensitiveMoney(monthlyReport.totalExpense, 'zh-TW', isAmountHidden)
    : '';
  const accountsQuery = useAccountsReadQuery();
  const budgetRadarQuery = useBudgetRadarReadQuery(currentDate);
  const radarState = budgetRadarQuery.data;
  const budgetPreviewData: DashboardBudgetPreviewData | undefined = radarState
    ? {
        periodLabel: `${radarState.periodStartDate} ~ ${radarState.periodEndDate}`,
        recordedIncome: formatSensitiveMoney(
          radarState.recordedIncome,
          'zh-TW',
          isAmountHidden,
        ),
        fixedCommitmentTotal: formatSensitiveMoney(
          radarState.fixedCommitmentTotal,
          'zh-TW',
          isAmountHidden,
        ),
        periodLivingExpense: formatSensitiveMoney(
          radarState.periodLivingExpense,
          'zh-TW',
          isAmountHidden,
        ),
        todaySpent: formatSensitiveMoney(
          radarState.todaySpent,
          'zh-TW',
          isAmountHidden,
        ),
        uncategorizedExpenseCount: radarState.uncategorizedExpenseCount,
        ...(radarState.goalPurchaseExpenseTotal !== null
          ? {
              goalPurchaseExpenseTotal: formatSensitiveMoney(
                radarState.goalPurchaseExpenseTotal,
                'zh-TW',
                isAmountHidden,
              ),
            }
          : {}),
      }
    : undefined;
  const budgetErrorMessage = budgetRadarQuery.error?.detail;
  const budgetIsEmpty = Boolean(
    radarState
    && radarState.recordedIncome === 0
    && radarState.fixedCommitmentTotal === 0
    && radarState.periodLivingExpense === 0
    && radarState.todaySpent === 0
    && radarState.uncategorizedExpenseCount === 0
    && radarState.activeFixedCommitments.length === 0
    && (radarState.goalPurchaseExpenseTotal === null
      || radarState.goalPurchaseExpenseTotal === 0)
    && (radarState.goalPurchaseCount === null
      || radarState.goalPurchaseCount === 0),
  );
  const accountsPreviewItems = (accountsQuery.data?.items ?? [])
    .slice(0, 3)
    .map((account) => ({
      id: account.id,
      name: account.name,
      accountTypeLabel: getDashboardAccountTypeLabel(account.accountType),
      balanceDisplay: formatSensitiveMoney(
        account.balance,
        'zh-TW',
        isAmountHidden,
      ),
    }));
  const accountsPreviewErrorMessage = accountsQuery.isError
    ? accountsQuery.error instanceof Error
      ? accountsQuery.error.message
      : '無法載入帳戶資料。'
    : undefined;
  const accountsPreviewEmpty =
    accountsQuery.isSuccess && accountsPreviewItems.length === 0;
  const goalsQuery = useGoalsReadQuery();
  const goalsPreviewItems = (goalsQuery.data ?? []).slice(0, 2).map((goal) => ({
    id: goal.id,
    name: goal.name,
    progress: calculateGoalProgress(goal.currentAmount, goal.targetAmount),
  }));
  const goalsPreviewStatus = goalsQuery.isLoading
    ? 'loading'
    : goalsQuery.isError
      ? 'error'
      : goalsPreviewItems.length === 0
        ? 'empty'
        : 'success';
  const goalsPreviewErrorMessage = goalsQuery.error
    ? `無法載入目標：${goalsQuery.error.detail}`
    : '';
  const transactionsQuery = useTransactionsInfiniteQuery({ pageSize: 5 });
  const recentTransactions = flattenTransactionPages(
    transactionsQuery.data?.pages ?? [],
  )
    .map(mapV4Transaction)
    .map((transaction) => {
      const type = transaction.transactionType;
      const tone = type === 'unknown' ? 'transfer' : type;
      const typeLabel = type === 'income'
        ? '收入'
        : type === 'expense'
          ? '支出'
          : type === 'transfer'
            ? '轉帳'
            : '交易';

      return {
        id: transaction.id,
        title: transaction.title,
        tone,
        icon: type === 'income'
          ? '+'
          : type === 'transfer'
            ? '↔'
            : type === 'expense'
              ? '−'
              : '?',
        categoryLabel: transaction.categoryName ?? typeLabel,
        accountLabel: transaction.accountName ?? '未指定帳戶',
        dateTime: transaction.transactionDate.isoDate,
        dateDisplay: formatDate(
          transaction.transactionDate.isoDate,
          dashboardLanguage,
          { month: 'short', day: '2-digit' },
        ),
        amountDisplay: formatSensitiveMoney(
          transaction.amount,
          dashboardLanguage,
          isAmountHidden,
          {
            amountSign: type === 'income'
              ? 'positive'
              : type === 'expense'
                ? 'negative'
                : undefined,
          },
        ),
      };
    });
  const recentTransactionsStatus = transactionsQuery.isLoading
    ? 'loading'
    : transactionsQuery.isError
      ? 'error'
      : recentTransactions.length === 0
        ? 'empty'
        : 'success';
  const recentTransactionsErrorMessage = transactionsQuery.error instanceof Error
    ? transactionsQuery.error.message
    : '無法載入最近交易。';

  return (
    <main className="v4-home" aria-busy={isLoading || summaryQuery.isLoading}>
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
      {summaryQuery.isLoading && (
        <p className="v4-dashboard-loading" role="status">
          正在載入財務摘要…
        </p>
      )}
      {summaryQuery.isError && (
        <section className="v4-home__error" role="alert">
          <h2>無法載入財務摘要</h2>
          <p>{summaryQuery.error.detail}</p>
          <button
            disabled={summaryQuery.isFetching}
            onClick={() => void summaryQuery.refetch()}
            type="button"
          >
            重試摘要
          </button>
        </section>
      )}
      <DashboardHero
        dateLabel={heroDateLabel}
        remainingLabel={heroRemainingLabel}
        spentTodayLabel={heroSpentTodayLabel}
        dailyLimitLabel={heroDailyLimitLabel}
        isPrivacyMode={isAmountHidden}
        onTogglePrivacy={toggleAmountVisibility}
      />
      <DashboardSummaryCards cards={summaryCards} />
      <DashboardQuickActions actions={quickActions} />
      <div className="v4-dashboard-layout">
        <div className="v4-dashboard-layout__main">
          <DashboardRecentTransactions
            transactions={recentTransactions}
            status={recentTransactionsStatus}
            errorMessage={recentTransactionsErrorMessage}
          />
          <DashboardInsights
            categories={dashboardInsightCategories}
            errorMessage={dashboardInsightsErrorMessage}
            incomeDisplay={dashboardInsightsIncomeDisplay}
            periodLabel={dashboardInsightsPeriodLabel}
            status={dashboardInsightsStatus}
            totalExpenseDisplay={dashboardInsightsExpenseDisplay}
          />
        </div>
        <div className="v4-dashboard-layout__side">
          <DashboardAccountsPreview
            accounts={accountsPreviewItems}
            empty={accountsPreviewEmpty}
            error={accountsQuery.isError}
            errorMessage={
              accountsPreviewErrorMessage ?? '無法載入帳戶資料。'
            }
            loading={accountsQuery.isLoading}
          />
          <DashboardGoalsPreview
            goals={goalsPreviewItems}
            status={goalsPreviewStatus}
            errorMessage={goalsPreviewErrorMessage}
          />
          <DashboardBudgetPreview
            data={budgetPreviewData}
            empty={budgetIsEmpty}
            error={Boolean(budgetErrorMessage)}
            errorMessage={budgetErrorMessage}
            loading={budgetRadarQuery.isLoading}
            onRetry={() => void budgetRadarQuery.refetch()}
          />
        </div>
      </div>
      <BottomNavigation />
    </main>
  );
}
