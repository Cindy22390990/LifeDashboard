// @vitest-environment jsdom
import { act, type ComponentProps, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import DashboardPage from '../DashboardPage';
import { DashboardGoalsPreview } from '../components/DashboardGoalsPreview';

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

const goals = [
  {
    id: 1,
    name: 'Emergency Fund',
    targetAmount: 10000,
    currentAmount: 6500,
    tier: 1 as const,
    goalType: 1 as const,
    status: 1 as const,
    note: '',
    completedDate: null,
  },
  {
    id: 2,
    name: 'New Laptop',
    targetAmount: 2000,
    currentAmount: 500,
    tier: 3 as const,
    goalType: 2 as const,
    status: 1 as const,
    note: '',
    completedDate: null,
  },
  {
    id: 3,
    name: 'Third Goal',
    targetAmount: 500,
    currentAmount: 100,
    tier: 2 as const,
    goalType: 1 as const,
    status: 1 as const,
    note: '',
    completedDate: null,
  },
];

describe('DashboardGoalsPreview', () => {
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

  function renderPreview(props: ComponentProps<typeof DashboardGoalsPreview>) {
    return render(<DashboardGoalsPreview {...props} />);
  }

  it('renders the prepared goals and their progress', () => {
    const preview = renderPreview({
      goals: [
        { id: 1, name: 'Emergency Fund', progress: 65 },
        { id: 2, name: 'New Laptop', progress: 25 },
      ],
      status: 'success',
      errorMessage: '',
    });

    expect(preview.textContent).toContain('Emergency Fund');
    expect(preview.textContent).toContain('65%');
    expect(preview.textContent).toContain('New Laptop');
    expect(preview.textContent).toContain('25%');
  });

  it('shows only the first two goals prepared by HomePage', () => {
    mocks.useGoalsReadQuery.mockReturnValue({
      data: goals,
      isError: false,
      isLoading: false,
      isSuccess: true,
      error: null,
    });

    const preview = render(<DashboardPage />);

    expect(preview.textContent).toContain('Emergency Fund');
    expect(preview.textContent).toContain('New Laptop');
    expect(preview.textContent).not.toContain('Third Goal');
    expect(preview.querySelectorAll('[role="progressbar"]')).toHaveLength(2);
  });

  it('renders the loading state', () => {
    const preview = renderPreview({
      goals: [],
      status: 'loading',
      errorMessage: '',
    });

    expect(preview.querySelector('[role="status"]')?.textContent).toBe('載入中');
  });

  it('renders the supplied error message', () => {
    const preview = renderPreview({
      goals: [],
      status: 'error',
      errorMessage: '無法載入目標：服務暫時無法使用。',
    });

    expect(preview.querySelector('[role="alert"]')?.textContent)
      .toBe('無法載入目標：服務暫時無法使用。');
  });

  it('renders the empty state', () => {
    const preview = renderPreview({
      goals: [],
      status: 'empty',
      errorMessage: '',
    });

    expect(preview.querySelector('[role="status"]')?.textContent)
      .toBe('尚未建立目標');
  });
});
