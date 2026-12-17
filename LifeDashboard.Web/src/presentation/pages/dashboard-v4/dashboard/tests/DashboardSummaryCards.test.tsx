// @vitest-environment jsdom
import { act, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { formatSensitiveMoney } from '../../../../../i18n/formatters';
import { usePrivacyDisplayStore } from '../../../../stores/privacyDisplayStore';
import DashboardPage from '../DashboardPage';
import { DashboardSummaryCards } from '../components/DashboardSummaryCards';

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

vi.mock('../../../../components/dashboard-v4/common/BottomNavigation', () => ({ BottomNavigation: () => null }));
vi.mock('../../../../components/dashboard-v4/common/DashboardV4Navigation', () => ({
  DashboardV4Navigation: () => null,
}));
vi.mock('../components/DashboardHero', () => ({ DashboardHero: () => null }));
vi.mock('../components/DashboardQuickActions', () => ({ DashboardQuickActions: () => null }));
vi.mock('../components/DashboardRecentTransactions', () => ({
  DashboardRecentTransactions: () => null,
}));
vi.mock('../components/DashboardAccountsPreview', () => ({
  DashboardAccountsPreview: () => null,
}));
vi.mock('../components/DashboardGoalsPreview', () => ({
  DashboardGoalsPreview: () => null,
}));
vi.mock('../components/DashboardInsights', () => ({ DashboardInsights: () => null }));
vi.mock('../components/DashboardBudgetPreview', () => ({
  DashboardBudgetPreview: () => null,
}));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { resolvedLanguage: 'en-US', language: 'en' },
  }),
}));

describe('DashboardSummaryCards', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    usePrivacyDisplayStore.getState().setAmountHidden(false);
    mocks.useAccountsReadQuery.mockReset().mockReturnValue({
      data: { items: [] },
      isError: false,
      isLoading: false,
      isSuccess: true,
      error: null,
    });
    mocks.useBudgetRadarReadQuery.mockReset().mockReturnValue({
      data: undefined,
      isError: false,
      isLoading: false,
      error: null,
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
      isError: false,
      isLoading: false,
      isFetching: false,
      error: null,
      refetch: vi.fn(),
    });
    mocks.useGoalsReadQuery.mockReset().mockReturnValue({
      data: [],
      isError: false,
      isLoading: false,
      isSuccess: true,
      error: null,
    });
    mocks.useTransactionsInfiniteQuery.mockReset().mockReturnValue({
      data: { pages: [] },
      isError: false,
      isLoading: false,
      error: null,
    });
  });

  afterEach(() => {
    if (root) act(() => root.unmount());
    container?.remove();
    usePrivacyDisplayStore.getState().setAmountHidden(false);
    vi.restoreAllMocks();
  });

  function render(element: ReactNode) {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root.render(<MemoryRouter>{element}</MemoryRouter>);
    });
    return container;
  }

  it('renders the four provided summary cards', () => {
    const page = render(
      <DashboardSummaryCards
        cards={[
          { label: '總資產', value: 'NT$12,000', tone: 'primary' },
          { label: '本月收入', value: 'NT$5,000', tone: 'income' },
          { label: '本月支出', value: 'NT$2,500', tone: 'expense' },
          { label: '今日剩餘可花', value: 'NT$400', tone: 'budget' },
        ]}
      />,
    );

    expect(page.querySelectorAll('.v4-dashboard-summary-card')).toHaveLength(4);
    expect(page.textContent).toContain('NT$12,000');
    expect(page.textContent).toContain('NT$5,000');
    expect(page.textContent).toContain('NT$2,500');
    expect(page.textContent).toContain('NT$400');
  });

  it('uses the existing formatted values prepared by HomePage', () => {
    const page = render(<DashboardPage />);
    const cards = Array.from(
      page.querySelectorAll('.v4-dashboard-summary-card'),
    );

    expect(cards.map((card) => card.querySelector('strong')?.textContent))
      .toEqual([
        formatSensitiveMoney(12000, 'zh-TW', false),
        formatSensitiveMoney(5000, 'zh-TW', false),
        formatSensitiveMoney(2500, 'zh-TW', false),
        formatSensitiveMoney(400, 'zh-TW', false),
      ]);
  });

  it('renders privacy-masked values prepared by HomePage', () => {
    usePrivacyDisplayStore.getState().setAmountHidden(true);

    const page = render(<DashboardPage />);

    expect(page.querySelectorAll('.v4-dashboard-summary-card strong'))
      .toHaveLength(4);
    expect(Array.from(
      page.querySelectorAll('.v4-dashboard-summary-card strong'),
    ).every((value) => value.textContent === '••••••')).toBe(true);
  });

  it('keeps dash fallbacks while summary data is missing or loading', () => {
    mocks.useDashboardSummaryQuery.mockReturnValue({
      data: undefined,
      isError: false,
      isLoading: true,
      isFetching: true,
      error: null,
      refetch: vi.fn(),
    });
    mocks.useDashboardHomeQuery.mockReturnValue({
      data: undefined,
      error: null,
      isError: false,
      isLoading: true,
      isFetching: true,
      refetch: vi.fn(),
    });

    const page = render(<DashboardPage />);
    const cards = Array.from(
      page.querySelectorAll('.v4-dashboard-summary-card strong'),
    );

    expect(page.textContent).toContain('正在載入財務摘要…');
    expect(cards.map((card) => card.textContent)).toEqual(['—', '—', '—', '—']);
  });
});
