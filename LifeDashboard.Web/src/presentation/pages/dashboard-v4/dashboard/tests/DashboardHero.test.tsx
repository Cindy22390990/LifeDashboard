// @vitest-environment jsdom
import { act, type ComponentProps, type ReactNode } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { formatDate } from '../../../../../i18n/formatters';
import { usePrivacyDisplayStore } from '../../../../stores/privacyDisplayStore';
import DashboardPage from '../DashboardPage';
import { DashboardHero } from '../components/DashboardHero';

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

const homeData = {
  businessDate: { isoDate: '2026-12-10' },
  dailyRemaining: 500,
  dailySpent: 125,
  dailySpendingLimit: 1000,
};

describe('DashboardHero', () => {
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
      data: homeData,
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

  function renderHero(props: ComponentProps<typeof DashboardHero>) {
    return render(<DashboardHero {...props} />);
  }

  it('renders the prepared date and amount labels', () => {
    const page = renderHero({
      dateLabel: <time dateTime="2026-12-10">December 10, 2026</time>,
      remainingLabel: 'NT$500',
      spentTodayLabel: 'NT$125',
      dailyLimitLabel: 'NT$1,000',
      isPrivacyMode: false,
      onTogglePrivacy: vi.fn(),
    });

    expect(page.querySelector('time')?.dateTime).toBe('2026-12-10');
    expect(page.textContent).toContain('December 10, 2026');
    expect(page.textContent).toContain('NT$500');
    expect(page.textContent).toContain('NT$125');
    expect(page.textContent).toContain('NT$1,000');
  });

  it('renders masked labels and calls the privacy toggle callback', () => {
    const onTogglePrivacy = vi.fn();
    const page = renderHero({
      dateLabel: 'December 10, 2026',
      remainingLabel: '••••••',
      spentTodayLabel: '••••••',
      dailyLimitLabel: '••••••',
      isPrivacyMode: true,
      onTogglePrivacy,
    });
    const toggle = page.querySelector('button');

    expect(toggle?.getAttribute('aria-pressed')).toBe('true');
    expect(toggle?.textContent).toBe('顯示金額');
    expect(page.textContent).toContain('••••••');
    act(() => toggle?.click());
    expect(onTogglePrivacy).toHaveBeenCalledOnce();
  });

  it('formats the HomePage date and toggles the shared privacy state', () => {
    const page = render(<DashboardPage />);
    const hero = page.querySelector('.v4-dashboard-hero');

    expect(hero?.querySelector('time')?.textContent).toBe(
      formatDate('2026-12-10', 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    );
    expect(hero?.querySelector('.v4-dashboard-hero__remaining')?.textContent)
      .not.toBe('—');

    act(() => hero?.querySelector('button')?.click());

    expect(hero?.querySelector('button')?.getAttribute('aria-pressed')).toBe('true');
    expect(hero?.querySelector('.v4-dashboard-hero__remaining')?.textContent)
      .toBe('••••••');
  });

  it('keeps the existing loading and missing-data fallbacks', () => {
    mocks.useDashboardHomeQuery.mockReturnValue({
      data: undefined,
      error: null,
      isError: false,
      isLoading: true,
      isFetching: true,
      refetch: vi.fn(),
    });
    const page = render(<DashboardPage />);
    const hero = page.querySelector('.v4-dashboard-hero');

    expect(page.textContent).toContain('正在載入首頁資料…');
    expect(hero?.querySelector('.v4-dashboard-hero__eyebrow')?.textContent).toBe('—');
    expect(hero?.querySelector('.v4-dashboard-hero__remaining')?.textContent).toBe('—');
    expect(Array.from(hero?.querySelectorAll('dd') ?? []).map((item) => item.textContent))
      .toEqual(['—', '—']);
  });
});
