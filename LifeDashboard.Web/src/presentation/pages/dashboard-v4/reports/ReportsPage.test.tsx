// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { I18nextProvider } from 'react-i18next';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../../api/dashboardV4/apiError';
import { dashboardV4Client } from '../../../../api/dashboardV4/dashboardV4Client';
import type { MonthlyReportDto } from '../../../../api/dashboard-v4/dto/monthlyReportDto';
import { formatDate, formatSensitiveMoney } from '../../../../i18n/formatters';
import i18n, { i18nReady } from '../../../../i18n';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';
import { REPORT_RANGE_TYPES } from './constants/reportPeriods';
import { ReportsPage } from './ReportsPage';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

function formatQueryDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

describe('ReportsPage', () => {
  let container: HTMLDivElement | undefined;
  let root: Root | undefined;
  let queryClient: QueryClient | undefined;
  let originalCreateObjectUrl: PropertyDescriptor | undefined;
  let originalRevokeObjectUrl: PropertyDescriptor | undefined;
  let urlApiOverridden = false;

  beforeEach(() => {
    usePrivacyDisplayStore.getState().setAmountHidden(false);
    vi.spyOn(dashboardV4Client, 'getAccountBalanceTrend').mockResolvedValue({
      rangeType: REPORT_RANGE_TYPES.Month,
      startDate: '2026-12-01',
      endDate: '2027-01-01',
      dataPoints: [],
    });
  });

  afterEach(() => {
    if (root && container) {
      act(() => root?.unmount());
      container.remove();
    }
    queryClient?.clear();
    usePrivacyDisplayStore.getState().setAmountHidden(false);
    if (urlApiOverridden) {
      if (originalCreateObjectUrl) {
        Object.defineProperty(URL, 'createObjectURL', originalCreateObjectUrl);
      } else {
        Reflect.deleteProperty(URL, 'createObjectURL');
      }
      if (originalRevokeObjectUrl) {
        Object.defineProperty(URL, 'revokeObjectURL', originalRevokeObjectUrl);
      } else {
        Reflect.deleteProperty(URL, 'revokeObjectURL');
      }
    }
    root = undefined;
    container = undefined;
    queryClient = undefined;
    originalCreateObjectUrl = undefined;
    originalRevokeObjectUrl = undefined;
    urlApiOverridden = false;
    vi.restoreAllMocks();
  });

  async function renderPage() {
    await i18nReady;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    const renderedQueryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    queryClient = renderedQueryClient;

    await act(async () => {
      root?.render(
        <MemoryRouter>
          <I18nextProvider i18n={i18n}>
            <QueryClientProvider client={renderedQueryClient}>
              <ReportsPage />
            </QueryClientProvider>
          </I18nextProvider>
        </MemoryRouter>,
      );
    });

    return container;
  }

  it('shows a loading state while the report range query is pending', async () => {
    vi.spyOn(dashboardV4Client, 'getReportRange')
      .mockReturnValue(new Promise<MonthlyReportDto>(() => {}));

    const page = await renderPage();

    expect(page.querySelector('[role="status"]')?.textContent)
      .toBe('正在載入報表…');
    expect(getExportButton(page).disabled).toBe(true);
  });

  it('defaults to the Month range and requests the selected date', async () => {
    const now = new Date();
    vi.spyOn(dashboardV4Client, 'getReportRange').mockResolvedValue({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      totalIncome: 0,
      totalExpense: 0,
      balance: 0,
      categories: [],
      dailyExpenses: [],
    });

    const page = await renderPage();

    await vi.waitFor(() => {
      expect(getRangeButton(page, '本月').getAttribute('aria-pressed')).toBe('true');
    });
    expect(dashboardV4Client.getReportRange)
      .toHaveBeenCalledWith(REPORT_RANGE_TYPES.Month, formatQueryDate(now));
  });

  it.each([
    ['本週', REPORT_RANGE_TYPES.Week],
    ['近半年', REPORT_RANGE_TYPES.HalfYear],
    ['本年', REPORT_RANGE_TYPES.Year],
  ] as const)(
    'requests the %s range when selected',
    async (label, type) => {
      const now = new Date();
      const getReportRange = vi
        .spyOn(dashboardV4Client, 'getReportRange')
        .mockResolvedValue({
          year: now.getFullYear(),
          month: now.getMonth() + 1,
          totalIncome: 0,
          totalExpense: 0,
          balance: 0,
          categories: [],
          dailyExpenses: [],
        });

      const page = await renderPage();
      const rangeButton = getRangeButton(page, label);
      await vi.waitFor(() => expect(rangeButton.disabled).toBe(false));

      act(() => rangeButton.click());

      await vi.waitFor(() => {
        expect(getReportRange).toHaveBeenCalledWith(type, formatQueryDate(now));
        expect(rangeButton.getAttribute('aria-pressed')).toBe('true');
      });
    },
  );

  it('renders the account balance trend chart', async () => {
    const now = new Date();
    vi.spyOn(dashboardV4Client, 'getReportRange').mockResolvedValue({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      totalIncome: 1000,
      totalExpense: 400,
      balance: 600,
      categories: [],
      dailyExpenses: [],
    });
    vi.spyOn(dashboardV4Client, 'getAccountBalanceTrend').mockResolvedValue({
      rangeType: REPORT_RANGE_TYPES.Month,
      startDate: '2026-12-01',
      endDate: '2027-01-01',
      dataPoints: [
        { date: '2026-12-01', totalBalance: 1000 },
        { date: '2026-12-09', totalBalance: 1250 },
      ],
    });

    const page = await renderPage();

    await vi.waitFor(() => {
      const card = page.querySelector(
        '[aria-labelledby="reports-account-balance-trend-title"]',
      );
      expect(card?.textContent).toContain('帳戶餘額趨勢');
      expect(card?.querySelector('[aria-label="帳戶餘額趨勢圖"]')).not.toBeNull();
    });
  });

  it('shows an empty state when the account balance trend has no data points', async () => {
    vi.spyOn(dashboardV4Client, 'getReportRange').mockResolvedValue({
      year: 2026,
      month: 12,
      totalIncome: 0,
      totalExpense: 0,
      balance: 0,
      categories: [],
      dailyExpenses: [],
    });
    vi.spyOn(dashboardV4Client, 'getAccountBalanceTrend').mockResolvedValue({
      rangeType: REPORT_RANGE_TYPES.Month,
      startDate: '2026-12-01',
      endDate: '2027-01-01',
      dataPoints: [],
    });

    const page = await renderPage();

    await vi.waitFor(() => {
      expect(page.querySelector(
        '[aria-labelledby="reports-account-balance-trend-title"]',
      )?.textContent).toContain('暫無帳戶餘額資料');
    });
  });

  it('requests a new account balance trend after switching ranges', async () => {
    const now = new Date();
    vi.spyOn(dashboardV4Client, 'getReportRange').mockResolvedValue({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      totalIncome: 0,
      totalExpense: 0,
      balance: 0,
      categories: [],
      dailyExpenses: [],
    });
    const getTrend = vi
      .spyOn(dashboardV4Client, 'getAccountBalanceTrend')
      .mockResolvedValue({
        rangeType: REPORT_RANGE_TYPES.Week,
        startDate: '2026-12-07',
        endDate: '2026-12-14',
        dataPoints: [{ date: '2026-12-09', totalBalance: 1000 }],
      });

    const page = await renderPage();
    const weekButton = getRangeButton(page, '本週');
    await vi.waitFor(() => expect(weekButton.disabled).toBe(false));

    act(() => weekButton.click());

    await vi.waitFor(() => {
      expect(getTrend).toHaveBeenCalledWith(
        REPORT_RANGE_TYPES.Week,
        formatQueryDate(now),
      );
      expect(page.querySelector(
        '[aria-labelledby="reports-account-balance-trend-title"]',
      )?.textContent).toContain('帳戶餘額趨勢');
    });
  });

  it('masks account balance trend values in privacy mode', async () => {
    vi.spyOn(dashboardV4Client, 'getReportRange').mockResolvedValue({
      year: 2026,
      month: 12,
      totalIncome: 0,
      totalExpense: 0,
      balance: 0,
      categories: [],
      dailyExpenses: [],
    });
    vi.spyOn(dashboardV4Client, 'getAccountBalanceTrend').mockResolvedValue({
      rangeType: REPORT_RANGE_TYPES.Month,
      startDate: '2026-12-01',
      endDate: '2027-01-01',
      dataPoints: [{ date: '2026-12-09', totalBalance: 12500 }],
    });
    usePrivacyDisplayStore.getState().setAmountHidden(true);

    const page = await renderPage();
    const locale = i18n.resolvedLanguage ?? i18n.language;

    await vi.waitFor(() => {
      const card = page.querySelector(
        '[aria-labelledby="reports-account-balance-trend-title"]',
      );
      expect(card?.textContent).toContain(formatSensitiveMoney(12500, locale, true));
      expect(card?.textContent).not.toContain(
        formatSensitiveMoney(12500, locale, false),
      );
    });
  });

  it('uses the month navigation date as the range query date', async () => {
    const now = new Date();
    const previousMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const getReportRange = vi
      .spyOn(dashboardV4Client, 'getReportRange')
      .mockResolvedValue({
        year: now.getFullYear(),
        month: now.getMonth() + 1,
        totalIncome: 0,
        totalExpense: 0,
        balance: 0,
        categories: [],
        dailyExpenses: [],
      });

    const page = await renderPage();
    const previousMonthButton = page.querySelector<HTMLButtonElement>(
      'button[aria-label="上個月"]',
    );
    expect(previousMonthButton).not.toBeNull();
    await vi.waitFor(() => expect(previousMonthButton?.disabled).toBe(false));

    act(() => previousMonthButton?.click());

    await vi.waitFor(() => {
      expect(getReportRange).toHaveBeenCalledWith(
        REPORT_RANGE_TYPES.Month,
        formatQueryDate(previousMonth),
      );
    });
  });

  it('uses today again after navigating back to the current month', async () => {
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2026, 11, 23, 10) });
    try {
      const getReportRange = vi
        .spyOn(dashboardV4Client, 'getReportRange')
        .mockResolvedValue({
          year: 2026,
          month: 12,
          totalIncome: 0,
          totalExpense: 0,
          balance: 0,
          categories: [],
          dailyExpenses: [],
        });

      const page = await renderPage();
      const clickWhenReady = async (find: () => HTMLButtonElement | null) => {
        await vi.waitFor(() => expect(find()?.disabled).toBe(false));
        await act(async () => find()?.click());
      };
      const byLabel = (label: string) => () =>
        page.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`);

      await clickWhenReady(byLabel('上個月'));
      await vi.waitFor(() => expect(getReportRange)
        .toHaveBeenCalledWith(REPORT_RANGE_TYPES.Month, '2026-11-01'));
      await clickWhenReady(byLabel('下個月'));
      await clickWhenReady(() => getRangeButton(page, '本週'));

      await vi.waitFor(() => expect(getReportRange)
        .toHaveBeenLastCalledWith(REPORT_RANGE_TYPES.Week, '2026-12-23'));
    } finally {
      vi.useRealTimers();
    }
  });

  it('continues to render category and daily data after switching ranges', async () => {
    const now = new Date();
    vi.spyOn(dashboardV4Client, 'getReportRange').mockResolvedValue({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      totalIncome: 1000,
      totalExpense: 400,
      balance: 600,
      categories: [{
        categoryId: 'food-category',
        categoryName: '餐飲',
        bucketType: 1,
        income: 0,
        expense: 400,
        transactionCount: 2,
      }],
      dailyExpenses: [{ date: '2026-12-08', amount: 400 }],
    });

    const page = await renderPage();
    const weekButton = getRangeButton(page, '本週');
    await vi.waitFor(() => expect(weekButton.disabled).toBe(false));

    act(() => weekButton.click());

    await vi.waitFor(() => {
      expect(weekButton.getAttribute('aria-pressed')).toBe('true');
      expect(page.querySelector('[aria-labelledby="reports-category-share-title"]')
        ?.textContent).toContain('餐飲');
      expect(page.querySelector('[aria-labelledby="reports-daily-spending-title"] time')
        ?.getAttribute('datetime')).toBe('2026-12-08');
    });
  });

  it('renders monthly summary and category data from the V4 client', async () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    vi.spyOn(dashboardV4Client, 'getReportRange').mockResolvedValue({
      year,
      month,
      totalIncome: 5000,
      totalExpense: 2500,
      balance: 2500,
      categories: [{
        categoryId: 'food-category',
        categoryName: '餐飲',
        bucketType: 1,
        income: 0,
        expense: 2500,
        transactionCount: 3,
      }],
      dailyExpenses: [],
    });

    const page = await renderPage();

    await act(async () => {
      await vi.waitFor(() => {
        expect(page.textContent).toContain('餐飲');
      });
    });
    const locale = i18n.resolvedLanguage ?? i18n.language;
    const comparison = page.querySelector<HTMLElement>(
      '[aria-labelledby="reports-income-expense-title"]',
    );
    expect(dashboardV4Client.getReportRange)
      .toHaveBeenCalledWith(REPORT_RANGE_TYPES.Month, formatQueryDate(now));
    expect(page.textContent).toContain(`${year} 年 ${month} 月摘要`);
    expect(getExportButton(page).disabled).toBe(false);
    expect(comparison).not.toBeNull();
    expect(comparison?.textContent).toContain('總收入');
    expect(comparison?.textContent)
      .toContain(formatSensitiveMoney(5000, locale, false));
    expect(comparison?.textContent)
      .toContain(formatSensitiveMoney(2500, locale, false));
    expect(page.textContent).toContain('結餘');
  });

  it('renders the saving rate to one decimal place for positive income', async () => {
    const now = new Date();
    vi.spyOn(dashboardV4Client, 'getReportRange').mockResolvedValue({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      totalIncome: 45000,
      totalExpense: 12000,
      balance: 33000,
      categories: [],
      dailyExpenses: [],
    });

    const page = await renderPage();

    await act(async () => {
      await vi.waitFor(() => {
        expect(page.querySelector('[aria-labelledby="reports-summary-title"]')?.textContent)
          .toContain('儲蓄率');
      });
    });
    expect(page.querySelector('[aria-labelledby="reports-summary-title"]')?.textContent)
      .toContain('73.3%');
  });

  it('shows an em dash for the saving rate when income is zero', async () => {
    const now = new Date();
    vi.spyOn(dashboardV4Client, 'getReportRange').mockResolvedValue({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      totalIncome: 0,
      totalExpense: 0,
      balance: 0,
      categories: [],
      dailyExpenses: [],
    });

    const page = await renderPage();

    await act(async () => {
      await vi.waitFor(() => {
        expect(page.querySelector('[aria-labelledby="reports-summary-title"]')?.textContent)
          .toContain('儲蓄率');
      });
    });
    expect(page.querySelector('[aria-labelledby="reports-summary-title"]')?.textContent)
      .toContain('—');
  });

  it('keeps negative saving rates when expenses exceed income', async () => {
    const now = new Date();
    vi.spyOn(dashboardV4Client, 'getReportRange').mockResolvedValue({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      totalIncome: 100,
      totalExpense: 120.5,
      balance: -20.5,
      categories: [],
      dailyExpenses: [],
    });

    const page = await renderPage();

    await act(async () => {
      await vi.waitFor(() => {
        expect(page.querySelector('[aria-labelledby="reports-summary-title"]')?.textContent)
          .toContain('-20.5%');
      });
    });
  });

  it('shows the API error and offers a retry', async () => {
    vi.spyOn(dashboardV4Client, 'getReportRange').mockRejectedValue(
      new ApiError({
        status: 500,
        type: 'server-error',
        title: 'Server Error',
        detail: '月報讀取失敗。',
      }),
    );

    const page = await renderPage();

    await vi.waitFor(() => {
      expect(page.textContent).toContain('月報讀取失敗。');
    });
    expect(getExportButton(page).disabled).toBe(true);
    expect(page.querySelector('[role="alert"]')).not.toBeNull();
    expect(Array.from(page.querySelectorAll('button'))
      .some((button) => button.textContent?.trim() === '重試')).toBe(true);
  });

  it('masks income and expense amounts when privacy display is enabled', async () => {
    const now = new Date();
    vi.spyOn(dashboardV4Client, 'getReportRange').mockResolvedValue({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      totalIncome: 5000,
      totalExpense: 2500,
      balance: 2500,
      categories: [],
      dailyExpenses: [],
    });
    usePrivacyDisplayStore.getState().setAmountHidden(true);

    const page = await renderPage();

    await act(async () => {
      await vi.waitFor(() => {
        expect(page.querySelector('[aria-labelledby="reports-income-expense-title"]')?.textContent)
          .toContain('••••••');
      });
    });
    const comparison = page.querySelector<HTMLElement>(
      '[aria-labelledby="reports-income-expense-title"]',
    );
    const summary = page.querySelector<HTMLElement>(
      '[aria-labelledby="reports-summary-title"]',
    );
    expect(comparison?.textContent)
      .not.toContain('5,000');
    expect(comparison?.textContent)
      .not.toContain('2,500');
    expect(summary?.textContent).toContain('••••••');
    expect(summary?.textContent).toContain('50.0%');
  });

  it('shows the empty state when the report has no values or categories', async () => {
    vi.spyOn(dashboardV4Client, 'getReportRange').mockImplementation(
      async (_type, date) => ({
        year: new Date(`${date}T00:00:00`).getFullYear(),
        month: new Date(`${date}T00:00:00`).getMonth() + 1,
        totalIncome: 0,
        totalExpense: 0,
        balance: 0,
        categories: [],
        dailyExpenses: [],
      }),
    );

    const page = await renderPage();

    await vi.waitFor(() => {
      expect(page.textContent).toContain('本月尚無報表資料。');
    });
    expect(getExportButton(page).disabled).toBe(true);
    expect(page.textContent).toContain('收入');
    expect(page.textContent).not.toContain('正在載入報表');
  });

  it('renders category expense shares and masks amounts in privacy mode', async () => {
    const now = new Date();
    vi.spyOn(dashboardV4Client, 'getReportRange').mockResolvedValue({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      totalIncome: 0,
      totalExpense: 20000,
      balance: -20000,
      categories: [
        {
          categoryId: 'food-category',
          categoryName: '餐飲',
          bucketType: 1,
          income: 0,
          expense: 8000,
          transactionCount: 4,
        },
        {
          categoryId: 'transport-category',
          categoryName: '交通',
          bucketType: 1,
          income: 0,
          expense: 4000,
          transactionCount: 2,
        },
      ],
      dailyExpenses: [],
    });

    const page = await renderPage();
    await vi.waitFor(() => {
      expect(page.querySelector('[aria-labelledby="reports-category-share-title"]'))
        .not.toBeNull();
    });

    const categoryShare = page.querySelector<HTMLElement>(
      '[aria-labelledby="reports-category-share-title"]',
    );
    const foodProgress = categoryShare?.querySelector<HTMLElement>(
      '[aria-label="餐飲 支出佔比"]',
    );
    const locale = i18n.resolvedLanguage ?? i18n.language;
    expect(categoryShare?.textContent).toContain('餐飲');
    expect(categoryShare?.textContent).toContain('40%');
    expect(categoryShare?.textContent).toContain(
      formatSensitiveMoney(8000, locale, false),
    );
    expect(foodProgress?.getAttribute('aria-valuenow')).toBe('40');
    expect(foodProgress?.querySelector(
      '.v4-reports-category-share__bar',
    )?.getAttribute('style')).toContain('width: 40%');

    act(() => usePrivacyDisplayStore.getState().setAmountHidden(true));
    expect(categoryShare?.textContent).toContain('••••••');
    expect(categoryShare?.textContent).not.toContain(
      formatSensitiveMoney(8000, locale, false),
    );
    expect(categoryShare?.textContent).toContain('40%');
  });

  it('shows the category expense empty state when no category has expenses', async () => {
    const now = new Date();
    vi.spyOn(dashboardV4Client, 'getReportRange').mockResolvedValue({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      totalIncome: 1000,
      totalExpense: 1200,
      balance: -200,
      categories: [],
      dailyExpenses: [],
    });

    const page = await renderPage();
    await vi.waitFor(() => {
      expect(page.querySelector('[aria-labelledby="reports-category-share-title"]')
        ?.textContent).toContain('本月尚無分類支出資料');
    });
  });

  it('shows the category expense empty state when total expense is zero', async () => {
    const now = new Date();
    vi.spyOn(dashboardV4Client, 'getReportRange').mockResolvedValue({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      totalIncome: 1000,
      totalExpense: 0,
      balance: 1000,
      categories: [{
        categoryId: 'food-category',
        categoryName: '餐飲',
        bucketType: 1,
        income: 0,
        expense: 100,
        transactionCount: 1,
      }],
      dailyExpenses: [],
    });

    const page = await renderPage();
    await vi.waitFor(() => {
      expect(page.querySelector('[aria-labelledby="reports-category-share-title"]')
        ?.textContent).toContain('本月尚無分類支出資料');
    });
    expect(page.textContent).not.toMatch(/NaN|Infinity/);
  });

  it('renders daily spending dates and values from the monthly report', async () => {
    const now = new Date();
    const expenses = [
    { date: '2026-11-02', amount: 2500 },
    { date: '2026-11-03', amount: 1000 },
    ];
    vi.spyOn(dashboardV4Client, 'getReportRange').mockResolvedValue({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    totalIncome: 0,
    totalExpense: 3500,
    balance: -3500,
    categories: [],
    dailyExpenses: expenses,
    });

    const page = await renderPage();

    await act(async () => {
    await vi.waitFor(() => {
      expect(page.querySelector('[aria-labelledby="reports-daily-spending-title"]'))
        .not.toBeNull();
    });
    });
    const trend = page.querySelector<HTMLElement>(
    '[aria-labelledby="reports-daily-spending-title"]',
    );
    const locale = i18n.resolvedLanguage ?? i18n.language;
    expect(trend?.querySelector('time')?.dateTime).toBe(expenses[0].date);
    expect(trend?.textContent).toContain(formatDate(expenses[0].date, locale, {
    month: 'short',
    day: 'numeric',
    }));
    expect(trend?.textContent)
    .toContain(formatSensitiveMoney(expenses[0].amount, locale, false));
  });

  it('scales daily spending bars relative to the maximum amount', async () => {
    const now = new Date();
    vi.spyOn(dashboardV4Client, 'getReportRange').mockResolvedValue({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    totalIncome: 0,
    totalExpense: 175,
    balance: -175,
    categories: [],
    dailyExpenses: [
      { date: '2026-11-02', amount: 100 },
      { date: '2026-11-03', amount: 25 },
      { date: '2026-11-04', amount: 50 },
    ],
    });

    const page = await renderPage();

    await act(async () => {
    await vi.waitFor(() => {
      expect(page.querySelectorAll('.v4-reports-daily-trend__bar')).toHaveLength(3);
    });
    });
    const bars = Array.from(
    page.querySelectorAll<HTMLElement>('.v4-reports-daily-trend__bar'),
    );
    expect(bars.map((bar) => bar.style.width)).toEqual(['100%', '25%', '50%']);
  });

  it('renders zero-width daily bars without NaN when all expenses are zero', async () => {
    const now = new Date();
    vi.spyOn(dashboardV4Client, 'getReportRange').mockResolvedValue({
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      totalIncome: 0,
      totalExpense: 0,
      balance: 0,
      categories: [],
      dailyExpenses: [
        { date: '2026-11-02', amount: 0 },
        { date: '2026-11-03', amount: 0 },
      ],
    });

    const page = await renderPage();
    await vi.waitFor(() => {
      expect(page.querySelectorAll('.v4-reports-daily-trend__bar')).toHaveLength(2);
    });

    const bars = Array.from(
      page.querySelectorAll<HTMLElement>('.v4-reports-daily-trend__bar'),
    );
    expect(bars.map((bar) => bar.style.width)).toEqual(['0%', '0%']);
    expect(page.textContent).not.toMatch(/NaN|Infinity/);
  });

  it('shows the no-spending empty state for an empty daily expense list', async () => {
    const now = new Date();
    vi.spyOn(dashboardV4Client, 'getReportRange').mockResolvedValue({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    totalIncome: 1000,
    totalExpense: 0,
    balance: 1000,
    categories: [],
    dailyExpenses: [],
    });

    const page = await renderPage();

    await vi.waitFor(() => {
    expect(page.querySelector('[aria-labelledby="reports-daily-spending-title"]')
      ?.textContent).toContain('本月沒有支出資料');
    });
  });

  it('masks daily expense amounts when privacy display is enabled', async () => {
    const now = new Date();
    const expenses = [
    { date: '2026-11-02', amount: 12500 },
    { date: '2026-11-03', amount: 2500 },
    ];
    vi.spyOn(dashboardV4Client, 'getReportRange').mockResolvedValue({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    totalIncome: 0,
    totalExpense: 15000,
    balance: -15000,
    categories: [],
    dailyExpenses: expenses,
    });
    usePrivacyDisplayStore.getState().setAmountHidden(true);

    const page = await renderPage();

    await act(async () => {
    await vi.waitFor(() => {
      expect(page.querySelector('[aria-labelledby="reports-daily-spending-title"]')
        ?.textContent).toContain('••••••');
    });
    });
    const trend = page.querySelector<HTMLElement>(
    '[aria-labelledby="reports-daily-spending-title"]',
    );
    const locale = i18n.resolvedLanguage ?? i18n.language;
    expect(trend?.textContent)
    .not.toContain(formatSensitiveMoney(expenses[0].amount, locale, false));
    expect(trend?.textContent)
    .not.toContain(formatSensitiveMoney(expenses[1].amount, locale, false));
  });

  it('creates a UTF-8 BOM CSV and triggers a browser download', async () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;
    vi.spyOn(dashboardV4Client, 'getReportRange').mockResolvedValue({
      year,
      month,
      totalIncome: 1000,
      totalExpense: 400,
      balance: 600,
      categories: [
        {
          categoryId: 'rent',
          categoryName: 'Rent',
          bucketType: 1,
          income: 0,
          expense: 300,
          transactionCount: 1,
        },
        {
          categoryId: 'food',
          categoryName: 'Cafe, "food"',
          bucketType: 1,
          income: 0,
          expense: 100,
          transactionCount: 1,
        },
      ],
      dailyExpenses: [],
    });

    originalCreateObjectUrl = Object.getOwnPropertyDescriptor(URL, 'createObjectURL');
    originalRevokeObjectUrl = Object.getOwnPropertyDescriptor(URL, 'revokeObjectURL');
    let downloadedBlob: Blob | undefined;
    const createObjectUrl = vi.fn((blob: Blob) => {
      downloadedBlob = blob;
      return 'blob:monthly-report';
    });
    const revokeObjectUrl = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: createObjectUrl,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: revokeObjectUrl,
    });
    urlApiOverridden = true;

    let clickedAnchor: HTMLAnchorElement | undefined;
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
      this: HTMLAnchorElement,
    ) {
      clickedAnchor = this;
    });

    const page = await renderPage();
    await act(async () => {
      await vi.waitFor(() => {
        expect(getExportButton(page).disabled).toBe(false);
      });
    });

    act(() => getExportButton(page).click());

    const blob = downloadedBlob;
    expect(blob).toBeInstanceOf(Blob);
    expect(blob?.type).toBe('text/csv;charset=utf-8');
    expect(clickedAnchor?.download).toBe(
      `monthly-report-${year}-${String(month).padStart(2, '0')}.csv`,
    );
    expect(clickedAnchor?.href).toBe('blob:monthly-report');

    if (!blob) {
      throw new Error('CSV Blob was not created.');
    }
    const bytes = new Uint8Array(await blob.arrayBuffer());
    expect(Array.from(bytes.slice(0, 3))).toEqual([0xef, 0xbb, 0xbf]);
    const csv = new TextDecoder('utf-8').decode(bytes.slice(3));
    expect(csv).toContain('"Year","Month","Total Income","Total Expense","Balance"');
    expect(csv).toContain(`"${year}","${month}","1000","400","600"`);
    expect(csv).toContain('"Category","Amount","Percentage"');
    expect(csv).toContain('"Rent","300","75"');
    expect(csv).toContain('"Cafe, ""food""","100","25"');
    expect(csv).not.toContain('transactionCount');
    await vi.waitFor(() => {
      expect(revokeObjectUrl).toHaveBeenCalledWith('blob:monthly-report');
    });
  });
});

function getExportButton(page: HTMLElement): HTMLButtonElement {
  const button = Array.from(page.querySelectorAll<HTMLButtonElement>('button'))
    .find((candidate) => candidate.textContent?.trim() === '匯出 CSV');
  if (!button) {
    throw new Error('CSV export button was not found.');
  }
  return button;
}

function getRangeButton(page: HTMLElement, label: string): HTMLButtonElement {
  const button = Array.from(page.querySelectorAll<HTMLButtonElement>(
    '[aria-label="選擇報表日期範圍"] button',
  )).find((candidate) => candidate.textContent?.trim() === label);
  if (!button) {
    throw new Error(`Report range button "${label}" was not found.`);
  }
  return button;
}
