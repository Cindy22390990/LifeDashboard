// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../../../api/dashboardV4/dashboardV4Client';
import { ApiError } from '../../../../api/dashboardV4/apiError';
import type { BudgetRadarReadDto } from '../../../../api/dashboard-v4/dto/budgetRadarReadDto';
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

describe('BudgetPage', () => {
  let container: HTMLDivElement;
  let root: Root;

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

  it('shows the loading state while the query is pending', async () => {
    vi.spyOn(dashboardV4Client, 'getBudgetRadar')
      .mockReturnValue(new Promise(() => {}));

    await renderPage();

    expect(container.textContent).toContain('載入預算中');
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
