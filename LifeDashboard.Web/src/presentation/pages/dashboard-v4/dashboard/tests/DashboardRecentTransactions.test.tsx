// @vitest-environment jsdom
import { act, type ComponentProps, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { formatDate, formatSensitiveMoney } from '../../../../../i18n/formatters';
import { usePrivacyDisplayStore } from '../../../../stores/privacyDisplayStore';
import DashboardPage from '../DashboardPage';
import { DashboardRecentTransactions } from '../components/DashboardRecentTransactions';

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

const firstPageTransactions = [
  {
    id: 'income-1',
    note: 'First income',
    amount: 1250,
    transactionType: 'Income',
    transactionDate: '2026-12-09',
    accountName: null,
    categoryName: null,
  },
  {
    id: 'unknown-1',
    note: null,
    amount: 600,
    transactionType: 'Unknown',
    transactionDate: '2026-12-08',
    accountName: null,
    categoryName: null,
  },
];

const secondPageTransactions = [
  {
    id: 'expense-1',
    note: 'Second page expense',
    amount: 125,
    transactionType: 'Expense',
    transactionDate: '2026-12-07',
    accountName: 'Cash',
    categoryName: 'Groceries',
  },
];

describe('DashboardRecentTransactions', () => {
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
      data: undefined,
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

  function renderTransactions(
    props: ComponentProps<typeof DashboardRecentTransactions>,
  ) {
    return render(<DashboardRecentTransactions {...props} />);
  }

  it('renders transactions from all pages in API order with existing formatting', () => {
    mocks.useTransactionsInfiniteQuery.mockReturnValue({
      data: {
        pages: [
          { items: firstPageTransactions },
          { items: secondPageTransactions },
        ],
      },
      isError: false,
      isLoading: false,
      error: null,
    });

    const page = render(<DashboardPage />);
    const rows = Array.from(page.querySelectorAll('.v4-dashboard-recent-row'));

    expect(mocks.useTransactionsInfiniteQuery).toHaveBeenCalledWith({ pageSize: 5 });
    expect(rows).toHaveLength(3);
    expect(rows.map((row) => row.querySelector('div strong')?.textContent))
      .toEqual(['First income', 'Transaction', 'Second page expense']);
    expect(rows[0].textContent).toContain(
      formatSensitiveMoney(1250, 'en-US', false, { amountSign: 'positive' }),
    );
    expect(rows[0].querySelector('time')?.textContent)
      .toBe(formatDate('2026-12-09', 'en-US', { month: 'short', day: '2-digit' }));
    expect(rows[1].querySelector('.v4-dashboard-recent-row__icon')?.textContent)
      .toBe('?');
    expect(rows[1].querySelector('.v4-dashboard-recent-row__icon')?.className)
      .toContain('is-transfer');
    expect(rows[1].textContent).toContain('交易');
    expect(rows[1].textContent).toContain('未指定帳戶');
    expect(rows[2].textContent).toContain(
      formatSensitiveMoney(125, 'en-US', false, { amountSign: 'negative' }),
    );
  });

  it('passes privacy-masked amounts through to the component', () => {
    usePrivacyDisplayStore.getState().setAmountHidden(true);
    mocks.useTransactionsInfiniteQuery.mockReturnValue({
      data: { pages: [{ items: [firstPageTransactions[0]] }] },
      isError: false,
      isLoading: false,
      error: null,
    });

    const page = render(<DashboardPage />);

    expect(page.textContent).toContain('••••••');
    expect(page.textContent).not.toContain(
      formatSensitiveMoney(1250, 'en-US', false, { amountSign: 'positive' }),
    );
  });

  it('renders loading, error, and empty states without retry controls', () => {
    let page = renderTransactions({
      transactions: [],
      status: 'loading',
      errorMessage: '',
    });
    expect(page.querySelector('[role="status"]')?.textContent)
      .toBe('正在載入最近交易…');

    page = renderTransactions({
      transactions: [],
      status: 'error',
      errorMessage: 'Network unavailable.',
    });
    expect(page.querySelector('[role="alert"]')?.textContent)
      .toBe('Network unavailable.');
    expect(page.querySelector('button')).toBeNull();

    page = renderTransactions({
      transactions: [],
      status: 'empty',
      errorMessage: '',
    });
    expect(page.querySelector('[role="status"]')?.textContent)
      .toBe('尚無交易紀錄。');
  });
});
