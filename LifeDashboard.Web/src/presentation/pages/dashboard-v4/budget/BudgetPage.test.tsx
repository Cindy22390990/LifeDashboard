// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../../../api/dashboardV4/dashboardV4Client';
import { ApiError } from '../../../../api/dashboardV4/apiError';
import type { BudgetRadarReadDto } from '../../../../api/dashboard-v4/dto/budgetRadarReadDto';
import type { LivingBudgetReadDto } from '../../../../api/dashboard-v4/dto/livingBudgetDto';
import { BudgetPage } from './BudgetPage';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const radarState: BudgetRadarReadDto = {
  dailySafeLimit: 100,
  todaySpent: 20,
  todayRemaining: 80,
  remainingDays: 10,
  totalLivingBudget: 1000,
  remainingLivingBudget: 800,
  uncategorizedExpenseAmount: 0,
  asOfDate: '2026-12-08',
  periodStartDate: '2026-12-05',
  periodEndDate: '2027-01-04',
  recordedIncome: 1000,
  fixedCommitmentTotal: 200,
  activeFixedCommitments: [],
  periodLivingExpense: 200,
  uncategorizedExpenseCount: 0,
  goalPurchaseExpenseTotal: null,
  goalPurchaseCount: null,
};

const disabledBudget: LivingBudgetReadDto = {
  isEnabled: false,
  payday: 5,
  periodStartDate: '2026-12-05',
  periodEndDate: '2027-01-04',
  isCurrentPeriod: true,
  expectedIncome: null,
  livingLimit: null,
  fixedCommitmentTotal: 15000,
  spent: 11550,
  uncategorizedCount: 2,
  uncategorizedAmount: 450,
  remainingDays: null,
  todaySuggested: null,
  todaySpent: null,
};

const enabledBudget: LivingBudgetReadDto = {
  ...disabledBudget,
  isEnabled: true,
  expectedIncome: 50000,
  livingLimit: 20000,
  remainingDays: 3,
  todaySuggested: 2933.33,
  todaySpent: 350,
};

describe('BudgetPage', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    vi.spyOn(dashboardV4Client, 'getLivingBudget').mockResolvedValue(disabledBudget);
    vi.spyOn(dashboardV4Client, 'getCategoryLimits').mockResolvedValue({
      periodStartDate: '2026-12-05',
      periodEndDate: '2027-01-04',
      items: [
        { categoryId: 'dining', name: '餐飲', icon: 'D', bucketType: 1, limit: 8000, spent: 6200 },
        { categoryId: 'shopping', name: '購物', icon: 'S', bucketType: 1, limit: 4000, spent: 3800 },
        { categoryId: 'steam', name: 'Steam', icon: 'G', bucketType: 2, limit: 2000, spent: 2200 },
        { categoryId: 'transport', name: '交通', icon: 'T', bucketType: 1, limit: null, spent: 50 },
      ],
    });
  });

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  async function renderPage() {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    await act(async () => {
      root.render(
        <MemoryRouter>
          <QueryClientProvider client={queryClient}>
            <BudgetPage />
          </QueryClientProvider>
        </MemoryRouter>,
      );
    });

    return queryClient;
  }

  it('renders sourced period and transaction values and requests the local current date', async () => {
    const getBudgetRadar = vi
      .spyOn(dashboardV4Client, 'getBudgetRadar')
      .mockResolvedValue(radarState);

    await renderPage();

    await vi.waitFor(() => {
      expect(container.textContent).toContain('已記錄收入');
      expect(container.textContent).toContain('$1,000.00');
      expect(container.textContent).toContain('2026-12-05 ~ 2027-01-04');
      expect(container.textContent).toContain('不顯示可支配餘額');
      expect(container.textContent).toContain('承諾金額，不代表已付款');
      expect(container.textContent).toContain('未分類與 Goal Purchase 支出另列');
    });

    const today = new Date();
    const currentDate = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0'),
    ].join('-');
    expect(getBudgetRadar).toHaveBeenCalledWith(currentDate);
  });

  const clickButton = (label: string) => act(async () => {
    const button = Array.from(container.querySelectorAll('button'))
      .find((candidate) => (
        candidate.textContent === label
        || candidate.getAttribute('aria-label') === label));
    if (!button) throw new Error(`Button not found: ${label}`);
    button.click();
  });

  function setInput(input: HTMLInputElement, value: string) {
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')
        ?.set?.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }

  it('enables living budget mode from the onboarding dialog', async () => {
    vi.spyOn(dashboardV4Client, 'getBudgetRadar').mockResolvedValue(radarState);
    const enable = vi.spyOn(dashboardV4Client, 'enableLivingBudget')
      .mockResolvedValue(undefined);
    await renderPage();
    await vi.waitFor(() => {
      expect(container.textContent).toContain('開啟生活預算模式');
    });
    await clickButton('開啟生活預算模式');
    const field = (name: string) =>
      container.querySelector<HTMLInputElement>(`input[name="${name}"]`)!;
    await clickButton('完成並開始使用');
    expect(enable).not.toHaveBeenCalled();

    setInput(field('expectedIncome'), '50000');
    setInput(field('livingLimit'), '20000');
    expect(container.textContent).toContain('剩餘「其他可用資金」：$15,000.00');
    await clickButton('完成並開始使用');

    expect(enable).toHaveBeenCalledWith({
      payday: 5, expectedIncome: 50000, livingLimit: 20000,
    });
  });

  it('shows the funnel and daily limit, and navigates to the previous period', async () => {
    vi.spyOn(dashboardV4Client, 'getBudgetRadar').mockResolvedValue(radarState);
    const getLiving = vi.spyOn(dashboardV4Client, 'getLivingBudget')
      .mockResolvedValue(enabledBudget);
    await renderPage();
    await vi.waitFor(() => {
      expect(container.textContent).toContain('其他可用資金：$15,000.00');
    });
    expect(container.textContent).toContain('剩餘 $8,450.00 / $20,000.00');
    expect(container.textContent).toContain('$2,933.33');
    expect(container.textContent).toContain('今日剩餘：$2,583.33');
    expect(container.textContent).toContain('本期有 2 筆未分類支出');
    expect(container.textContent).not.toContain('普通記帳模式');

    await clickButton('上一個預算週期');
    await vi.waitFor(() => {
      expect(getLiving).toHaveBeenLastCalledWith(expect.any(String), '2026-12-04');
    });
  });

  it('explains insufficient data and applies suggestions only as drafts', async () => {
    vi.spyOn(dashboardV4Client, 'getBudgetRadar').mockResolvedValue(radarState);
    const update = vi.spyOn(dashboardV4Client, 'updateCategoryLimits');
    const base = {
      requiredPeriods: 3, startDate: '2026-09-05', endDate: '2026-12-04',
    };
    vi.spyOn(dashboardV4Client, 'getCategoryLimitSuggestions')
      .mockResolvedValueOnce({ ...base, completedPeriods: 1, items: [] })
      .mockResolvedValueOnce({
        ...base,
        completedPeriods: 3,
        items: [{ categoryId: 'transport', average: 2650, suggested: 2700 }],
      });
    await renderPage();
    await vi.waitFor(() => expect(container.textContent).toContain('系統額度建議'));

    await clickButton('系統額度建議');
    await vi.waitFor(() => expect(container.textContent).toContain('目前資料不足'));
    await clickButton('系統額度建議');
    await vi.waitFor(() => {
      expect(container.querySelector('[role="dialog"]')).not.toBeNull();
    });
    await clickButton('全部套用建議');

    const inputs = container.querySelectorAll<HTMLInputElement>('[role="dialog"] input');
    expect(Array.from(inputs, (input) => input.value))
      .toEqual(['8000', '4000', '2000', '2700']);
    expect(update).not.toHaveBeenCalled();
  });

  it('shows limit progress and saves only the changed limits', async () => {
    vi.spyOn(dashboardV4Client, 'getBudgetRadar').mockResolvedValue(radarState);
    const update = vi.spyOn(dashboardV4Client, 'updateCategoryLimits')
      .mockResolvedValue(undefined);
    await renderPage();
    await vi.waitFor(() => {
      expect(container.textContent).toContain('安全範圍內');
    });
    expect(container.textContent).toContain('接近建議額度');
    expect(container.textContent).toContain('已超過建議額度 $200.00');
    expect(container.querySelectorAll('progress')).toHaveLength(3);

    await clickButton('管理額度');
    const inputs = container.querySelectorAll<HTMLInputElement>('[role="dialog"] input');
    expect(inputs).toHaveLength(4);
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
    act(() => {
      setter?.call(inputs[0], '');
      inputs[0].dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => {
      setter?.call(inputs[3], '3000');
      inputs[3].dispatchEvent(new Event('input', { bubbles: true }));
    });
    await clickButton('儲存額度設定');

    expect(update).toHaveBeenCalledWith({
      items: [
        { categoryId: 'dining', limit: null },
        { categoryId: 'transport', limit: 3000 },
      ],
    });
    await vi.waitFor(() => {
      expect(container.querySelector('[role="dialog"]')).toBeNull();
    });
  });

  it('shows the loading state while the query is pending', async () => {
    vi.spyOn(dashboardV4Client, 'getBudgetRadar')
      .mockReturnValue(new Promise(() => {}));

    await renderPage();

    await vi.waitFor(() => {
      expect(container.textContent).toContain('載入預算中');
    });
  });

  it('shows API errors from the query', async () => {
    vi.spyOn(dashboardV4Client, 'getBudgetRadar').mockRejectedValue(
      new ApiError({
        status: 500,
        type: 'server-error',
        title: 'Server Error',
        detail: 'Radar API failed.',
      }),
    );

    await renderPage();

    await vi.waitFor(() => {
      expect(container.textContent).toContain('無法載入預算：Radar API failed.');
    });
  });
});
