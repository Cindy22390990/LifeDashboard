// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { usePrivacyDisplayStore } from '../../../../stores/privacyDisplayStore';
import DashboardHomePage from '../DashboardHomePage';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const mocks = vi.hoisted(() => ({
  isMobile: false,
  dailyRemaining: 650,
  sheet: vi.fn<(props: { defaultDate?: string; defaultType?: string }) => null>(
    () => null,
  ),
}));

const success = (data: unknown) => ({ data, isError: false, refetch: vi.fn() });

vi.mock('../../../../hooks/useMobileViewport', () => ({
  useMobileViewport: () => mocks.isMobile,
}));
vi.mock('../../../../components/dashboard-v4/common/TransactionBottomSheet', () => ({
  TransactionBottomSheet: mocks.sheet,
}));
vi.mock('../../../../../hooks/dashboardV4/useDashboardHomeQuery', () => ({
  useDashboardHomeQuery: () => success({
    businessDate: { isoDate: '2026-12-23' },
    dailyRemaining: mocks.dailyRemaining,
    dailySpent: 350,
  }),
}));
vi.mock('../../../../../hooks/dashboardV4/useDashboardSummaryQuery', () => ({
  useDashboardSummaryQuery: () => success({ totalAssets: 1250000 }),
}));
vi.mock('../../../../../hooks/dashboardV4/useFixedCommitmentSummaryQuery', () => ({
  useFixedCommitmentSummaryQuery: () => success({
    items: [{ id: 'rent', name: '房租', amount: 12000, dueDay: 28 }],
  }),
}));
vi.mock('../../../../../hooks/dashboardV4/useDashboardCalendarQueries', () => ({
  useDashboardCalendarMonthQuery: () => success({
    daysByDate: {
      '2026-12-22': { date: '2026-12-22', totalIncome: 500, totalExpense: 0, hasTransfer: true },
      '2026-12-23': { date: '2026-12-23', totalIncome: 0, totalExpense: 350, hasTransfer: false },
    },
  }),
  useDashboardCalendarDayQuery: (date: string) => success({
    date,
    totalIncome: 0,
    totalExpense: 350,
    status: 'ready',
    transactions: ['午餐', '咖啡', '捷運', '第四筆'].map((title) => ({
      id: title,
      title,
      categoryKey: 'transactions.types.expense',
      accountName: '華南銀行',
      transactionType: 'expense',
      amount: 100,
    })),
  }),
}));
vi.mock('../../../../../hooks/dashboardV4/useProfile', () => ({
  useDisplayName: () => 'Cindy',
}));
vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string) => key,
    i18n: { resolvedLanguage: 'zh-TW', language: 'zh-TW' },
  }),
}));

describe('DashboardHomePage', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    mocks.isMobile = false;
    mocks.dailyRemaining = 650;
    mocks.sheet.mockClear();
    usePrivacyDisplayStore.getState().setAmountHidden(false);
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    usePrivacyDisplayStore.getState().setAmountHidden(false);
  });

  const render = () => act(() => {
    root.render(<MemoryRouter><DashboardHomePage /></MemoryRouter>);
  });
  const click = (selector: string) => act(() => {
    container.querySelector<HTMLElement>(selector)!.click();
  });
  const day = (date: string) => container.querySelector(`[data-date="${date}"]`)!;

  it('selects today and limits the day panel to three transactions', () => {
    render();

    expect(day('2026-12-23').getAttribute('aria-pressed')).toBe('true');
    expect(container.querySelectorAll('.home-day-panel__list li')).toHaveLength(3);
    expect(container.textContent).not.toContain('第四筆');
  });

  it('marks income, transfer and fixed commitments, with the daily net', () => {
    render();

    expect(day('2026-12-22').querySelector('.is-income')).not.toBeNull();
    expect(day('2026-12-22').querySelector('.is-transfer')).not.toBeNull();
    expect(day('2026-12-22').textContent).toContain('+500');
    expect(day('2026-12-28').querySelector('.is-fixed')).not.toBeNull();
  });

  it('marks only today as overspent when the daily remaining is negative', () => {
    mocks.dailyRemaining = -250;
    render();

    expect(container.querySelectorAll('.home-day .is-overspent')).toHaveLength(1);
    expect(day('2026-12-23').querySelector('.is-overspent')).not.toBeNull();
    expect(container.querySelector('.home-stat.is-overspent')?.textContent)
      .toContain('home.overspent');
  });

  it('opens the sheet for the selected day and as a transfer', () => {
    render();
    click('[data-date="2026-12-22"]');
    click('.home-day-panel__actions button:last-child');

    expect(mocks.sheet.mock.calls.at(-1)?.[0]).toMatchObject({
      defaultDate: '2026-12-22',
      defaultType: 'Transfer',
    });
  });

  it('falls back to today when adding from a future day', () => {
    render();
    click('[data-date="2026-12-28"]');
    expect(container.querySelector('.home-day-panel__fixed')?.textContent).toContain('房租');
    click('.home-page__fab');

    expect(mocks.sheet.mock.calls.at(-1)?.[0]).toMatchObject({
      defaultDate: '2026-12-23',
      defaultType: 'Expense',
    });
  });

  it('shows one week on mobile until the month is expanded', () => {
    mocks.isMobile = true;
    render();
    expect(container.querySelectorAll('.home-day')).toHaveLength(7);

    click('.home-calendar__month');
    expect(container.querySelectorAll('.home-day')).toHaveLength(35);
  });

  it('hides every amount in privacy mode', () => {
    usePrivacyDisplayStore.getState().setAmountHidden(true);
    render();

    expect(container.textContent).not.toContain('1,250,000');
    expect(container.textContent).toContain('••••••');
    expect(container.textContent).toMatch(/\$650/);
    expect(container.textContent).toContain('+500');
  });
});
