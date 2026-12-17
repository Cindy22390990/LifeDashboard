// @vitest-environment jsdom
import { act, type ComponentProps, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { MonthlyReportDto } from '../../../../../api/dashboard-v4/dto/monthlyReportDto';
import DashboardPage from '../DashboardPage';
import { DashboardInsights } from '../components/DashboardInsights';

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
vi.mock('../components/DashboardSummaryCards', () => ({ DashboardSummaryCards: () => null }));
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
vi.mock('../components/DashboardBudgetPreview', () => ({
  DashboardBudgetPreview: () => null,
}));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { resolvedLanguage: 'en-US', language: 'en' },
  }),
}));

const report: MonthlyReportDto = {
  year: 2026,
  month: 12,
  totalIncome: 5000,
  totalExpense: 2500,
  balance: 2500,
  categories: [
    {
      categoryId: 'food-category',
      categoryName: '餐飲',
      bucketType: 1,
      income: 0,
      expense: 2500,
      transactionCount: 3,
    },
  ],
  dailyExpenses: [],
};

const successProps: ComponentProps<typeof DashboardInsights> = {
  status: 'success',
  periodLabel: '2026 年 12 月',
  incomeDisplay: 'NT$5,000',
  totalExpenseDisplay: 'NT$2,500',
  categories: [{
    id: 'food-category',
    name: '餐飲',
    expenseDisplay: 'NT$2,500',
  }],
  errorMessage: '',
};

describe('DashboardInsights', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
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
      data: undefined,
      error: null,
      isError: false,
      isLoading: false,
      isFetching: false,
      refetch: vi.fn(),
    });
    mocks.useDashboardMonthlyReportQuery.mockReset().mockReturnValue({
      data: undefined,
      isLoading: false,
      isError: false,
      error: null,
    });
    mocks.useDashboardSummaryQuery.mockReset().mockReturnValue({
      data: undefined,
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

  function renderInsights(props: ComponentProps<typeof DashboardInsights>) {
    return render(<DashboardInsights {...props} />);
  }

  it('renders the prepared monthly totals and leading expense category', () => {
    const page = renderInsights(successProps);

    expect(page.textContent).toContain('2026 年 12 月');
    expect(page.textContent).toContain('餐飲');
    expect(page.textContent).toContain('NT$5,000');
    expect(page.textContent).toContain('NT$2,500');
  });

  it('renders loading, error, and empty report states', () => {
    let page = renderInsights({
      ...successProps,
      status: 'loading',
    });
    expect(page.querySelector('[role="status"]')?.textContent).toBe('載入中');

    page = renderInsights({
      ...successProps,
      status: 'error',
      errorMessage: '無法載入本月報表：Report unavailable.',
    });
    expect(page.querySelector('[role="alert"]')?.textContent)
      .toBe('無法載入本月報表：Report unavailable.');

    page = renderInsights({
      ...successProps,
      status: 'empty',
    });
    expect(page.querySelector('[role="status"]')?.textContent)
      .toBe('尚無月報資料');
  });

  it('shows the existing fallback when the report has no expense categories', () => {
    const page = renderInsights({
      ...successProps,
      categories: [],
    });

    expect(page.textContent).toContain('尚無分類支出');
  });

  it('renders the largest expense category prepared by HomePage', () => {
    const pageReport = {
      ...report,
      categories: [
        {
          categoryId: 'small',
          categoryName: '小額支出',
          bucketType: 1,
          income: 0,
          expense: 50,
          transactionCount: 1,
        },
        {
          categoryId: 'largest',
          categoryName: '最大支出',
          bucketType: 1,
          income: 0,
          expense: 1000,
          transactionCount: 2,
        },
        {
          categoryId: 'income-only',
          categoryName: '只有收入',
          bucketType: 1,
          income: 800,
          expense: 0,
          transactionCount: 1,
        },
      ],
    };
    mocks.useDashboardMonthlyReportQuery.mockReturnValue({
      data: pageReport,
      isLoading: false,
      isError: false,
      error: null,
    });

    const page = render(<DashboardPage />);

    expect(mocks.useDashboardMonthlyReportQuery).toHaveBeenCalledWith(
      new Date().getFullYear(),
      new Date().getMonth() + 1,
    );
    expect(page.textContent).toContain('最大支出');
    expect(page.textContent).not.toContain('小額支出');
    expect(page.textContent).not.toContain('只有收入');
  });
});
