// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePrivacyDisplayStore } from '../../../../stores/privacyDisplayStore';
import DashboardPage from '../DashboardPage';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const mocks = vi.hoisted(() => ({
  useAccountsReadQuery: vi.fn(),
  useBudgetRadarReadQuery: vi.fn(),
  useDashboardHomeQuery: vi.fn(),
  useDashboardMonthlyReportQuery: vi.fn(),
  useDashboardSummaryQuery: vi.fn(),
  useGoalsReadQuery: vi.fn(),
  useTransactionsInfiniteQuery: vi.fn(),
  formatDate: vi.fn(),
  formatSensitiveMoney: vi.fn(),
  useTranslation: vi.fn(),
  DashboardHero: vi.fn((_props: { remainingLabel: string }) => null),
  DashboardSummaryCards: vi.fn((_props: { cards: { value: string }[] }) => null),
  DashboardQuickActions: vi.fn(() => null),
  DashboardRecentTransactions: vi.fn(() => null),
  DashboardAccountsPreview: vi.fn(() => null),
  DashboardGoalsPreview: vi.fn(() => null),
  DashboardInsights: vi.fn(() => null),
  DashboardBudgetPreview: vi.fn((_props: { empty: boolean }) => null),
}));

vi.mock('../../../../../hooks/dashboardV4/useAccountsReadQuery', () => ({
  useAccountsReadQuery: mocks.useAccountsReadQuery,
}));
vi.mock('../../../../../hooks/dashboardV4/useBudgetRadarReadQuery', () => ({
  useBudgetRadarReadQuery: mocks.useBudgetRadarReadQuery,
}));
vi.mock('../../../../../hooks/dashboardV4/useDashboardHomeQuery', () => ({
  useDashboardHomeQuery: mocks.useDashboardHomeQuery,
}));
vi.mock('../../../../../hooks/dashboardV4/useDashboardMonthlyReportQuery', () => ({
  useDashboardMonthlyReportQuery: mocks.useDashboardMonthlyReportQuery,
}));
vi.mock('../../../../../hooks/dashboardV4/useDashboardSummaryQuery', () => ({
  useDashboardSummaryQuery: mocks.useDashboardSummaryQuery,
}));
vi.mock('../../../../../hooks/dashboardV4/useGoalsReadQuery', () => ({
  useGoalsReadQuery: mocks.useGoalsReadQuery,
}));
vi.mock('../../../../../hooks/dashboardV4/useTransactionsInfiniteQuery', () => ({
  useTransactionsInfiniteQuery: mocks.useTransactionsInfiniteQuery,
}));
vi.mock('../../../../../i18n/formatters', () => ({
  formatDate: mocks.formatDate,
  formatSensitiveMoney: mocks.formatSensitiveMoney,
}));
vi.mock('../../../../components/dashboard-v4/common/BottomNavigation', () => ({
  BottomNavigation: () => null,
}));
vi.mock('../../../../components/dashboard-v4/common/DashboardV4Navigation', () => ({
  DashboardV4Navigation: () => null,
}));
vi.mock('../components/DashboardHero', () => ({
  DashboardHero: mocks.DashboardHero,
}));
vi.mock('../components/DashboardSummaryCards', () => ({
  DashboardSummaryCards: mocks.DashboardSummaryCards,
}));
vi.mock('../components/DashboardQuickActions', () => ({
  DashboardQuickActions: mocks.DashboardQuickActions,
}));
vi.mock('../components/DashboardRecentTransactions', () => ({
  DashboardRecentTransactions: mocks.DashboardRecentTransactions,
}));
vi.mock('../components/DashboardAccountsPreview', () => ({
  DashboardAccountsPreview: mocks.DashboardAccountsPreview,
}));
vi.mock('../components/DashboardGoalsPreview', () => ({
  DashboardGoalsPreview: mocks.DashboardGoalsPreview,
}));
vi.mock('../components/DashboardInsights', () => ({
  DashboardInsights: mocks.DashboardInsights,
}));
vi.mock('../components/DashboardBudgetPreview', () => ({
  DashboardBudgetPreview: mocks.DashboardBudgetPreview,
}));
vi.mock('react-i18next', () => ({
  useTranslation: mocks.useTranslation,
}));

describe('DashboardPage', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    usePrivacyDisplayStore.getState().setAmountHidden(false);
    mocks.formatDate.mockReset().mockImplementation(
      (date: string, language: string) => `${date}:${language}`,
    );
    mocks.formatSensitiveMoney.mockReset().mockImplementation(
      (amount: number, language: string) => `${amount}:${language}`,
    );
    mocks.useTranslation.mockReset().mockReturnValue({
      t: (key: string) => key,
      i18n: { resolvedLanguage: 'en-US', language: 'en' },
    });
    mocks.useAccountsReadQuery.mockReset().mockReturnValue({
      data: { items: [] },
      error: null,
      isError: false,
      isLoading: false,
      isSuccess: true,
    });
    mocks.useBudgetRadarReadQuery.mockReset().mockReturnValue({
      data: {
        totalLivingBudget: 1000,
        remainingLivingBudget: 700,
        dailySafeLimit: 100,
        todaySpent: 20,
        todayRemaining: 80,
        remainingDays: 10,
        asOfDate: '2026-12-10',
        periodStartDate: '2026-12-05',
        periodEndDate: '2027-01-04',
        recordedIncome: 1200,
        fixedCommitmentTotal: 200,
        activeFixedCommitments: [],
        periodLivingExpense: 300,
        uncategorizedExpenseAmount: 0,
        uncategorizedExpenseCount: 0,
        goalPurchaseExpenseTotal: null,
        goalPurchaseCount: null,
      },
      error: null,
      isError: false,
      isLoading: false,
      refetch: vi.fn(),
    });
    mocks.useDashboardHomeQuery.mockReset().mockReturnValue({
      data: {
        businessDate: { isoDate: '2026-12-10' },
        dailyRemaining: 400,
        dailySpent: 100,
        dailySpendingLimit: 500,
      },
      error: null,
      isError: false,
      isLoading: false,
      isFetching: false,
      refetch: vi.fn(),
    });
    mocks.useDashboardMonthlyReportQuery.mockReset().mockReturnValue({
      data: undefined,
      error: null,
      isError: false,
      isLoading: false,
    });
    mocks.useDashboardSummaryQuery.mockReset().mockReturnValue({
      data: {
        totalAssets: 12000,
        monthlyIncome: 5000,
        monthlyExpense: 2500,
      },
      error: null,
      isError: false,
      isFetching: false,
      isLoading: false,
      refetch: vi.fn(),
    });
    mocks.useGoalsReadQuery.mockReset().mockReturnValue({
      data: [],
      error: null,
      isError: false,
      isLoading: false,
    });
    mocks.useTransactionsInfiniteQuery.mockReset().mockReturnValue({
      data: { pages: [] },
      error: null,
      isError: false,
      isLoading: false,
    });

    mocks.DashboardHero.mockClear();
    mocks.DashboardSummaryCards.mockClear();
    mocks.DashboardQuickActions.mockClear();
    mocks.DashboardRecentTransactions.mockClear();
    mocks.DashboardAccountsPreview.mockClear();
    mocks.DashboardGoalsPreview.mockClear();
    mocks.DashboardInsights.mockClear();
    mocks.DashboardBudgetPreview.mockClear();

    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  function renderPage() {
    act(() => {
      root.render(
        <MemoryRouter>
          <DashboardPage />
        </MemoryRouter>,
      );
    });
  }

  it('renders the Dashboard page sections', () => {
    renderPage();

    expect(mocks.DashboardHero).toHaveBeenCalled();
    expect(mocks.DashboardSummaryCards).toHaveBeenCalled();
    expect(mocks.DashboardQuickActions).toHaveBeenCalled();
    expect(mocks.DashboardRecentTransactions).toHaveBeenCalled();
    expect(mocks.DashboardInsights).toHaveBeenCalled();
    expect(mocks.DashboardAccountsPreview).toHaveBeenCalled();
    expect(mocks.DashboardGoalsPreview).toHaveBeenCalled();
    expect(mocks.DashboardBudgetPreview).toHaveBeenCalled();
  });

  it('passes the prepared empty state when a budget has no positive total', () => {
    mocks.useBudgetRadarReadQuery.mockReturnValue({
      data: {
        totalLivingBudget: 0,
        remainingLivingBudget: 0,
        dailySafeLimit: 0,
        todaySpent: 0,
        todayRemaining: 0,
        remainingDays: 10,
        asOfDate: '2026-12-10',
        periodStartDate: '2026-12-05',
        periodEndDate: '2027-01-04',
        recordedIncome: 0,
        fixedCommitmentTotal: 0,
        activeFixedCommitments: [],
        periodLivingExpense: 0,
        uncategorizedExpenseAmount: 0,
        uncategorizedExpenseCount: 0,
        goalPurchaseExpenseTotal: null,
        goalPurchaseCount: null,
      },
      error: null,
      isError: false,
      isLoading: false,
      refetch: vi.fn(),
    });

    renderPage();

    expect(mocks.DashboardBudgetPreview.mock.calls[0]?.[0].empty).toBe(true);
  });

  it('reuses the formatted daily remaining label in the summary card', () => {
    renderPage();

    const heroProps = mocks.DashboardHero.mock.calls[0]?.[0];
    const summaryProps = mocks.DashboardSummaryCards.mock.calls[0]?.[0];

    expect(heroProps.remainingLabel).toBe('400:zh-TW');
    expect(summaryProps.cards[3].value).toBe(heroProps.remainingLabel);
    expect(mocks.formatSensitiveMoney).toHaveBeenCalledTimes(10);
    expect(mocks.formatSensitiveMoney).toHaveBeenCalledWith(400, 'zh-TW', false);
  });

  it('uses the language fallback for date and money formatting', () => {
    mocks.useTranslation.mockReturnValue({
      t: (key: string) => key,
      i18n: { resolvedLanguage: undefined, language: 'zh-Hant' },
    });
    mocks.useTransactionsInfiniteQuery.mockReturnValue({
      data: {
        pages: [{
          items: [{
            id: 'income-1',
            note: 'Salary',
            amount: 1250,
            transactionType: 'Income',
            transactionDate: '2026-12-09',
            accountName: null,
            categoryName: null,
          }],
        }],
      },
      error: null,
      isError: false,
      isLoading: false,
    });

    renderPage();

    expect(mocks.formatDate).toHaveBeenCalledWith(
      '2026-12-10',
      'zh-Hant',
      expect.any(Object),
    );
    expect(mocks.formatSensitiveMoney).toHaveBeenCalledWith(
      1250,
      'zh-Hant',
      false,
      { amountSign: 'positive' },
    );
  });
});
