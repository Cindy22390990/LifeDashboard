// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { MonthlyReportDto } from '../../api/dashboard-v4/dto/monthlyReportDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { useDashboardMonthlyReportQuery } from './useDashboardMonthlyReportQuery';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const year = 2026;
const month = 12;
const report: MonthlyReportDto = {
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
};

describe('useDashboardMonthlyReportQuery', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  it('fetches the requested month under its date-specific query key', async () => {
    const getMonthlyReport = vi
      .spyOn(dashboardV4Client, 'getMonthlyReport')
      .mockResolvedValue(report);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    function Probe() {
      useDashboardMonthlyReportQuery(year, month);
      return null;
    }

    await act(async () => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <Probe />
        </QueryClientProvider>,
      );
    });

    const queryKey = dashboardV4Keys.reports.monthly(year, month);
    await vi.waitFor(() => {
      expect(queryClient.getQueryState(queryKey)?.status).toBe('success');
    });

    expect(getMonthlyReport).toHaveBeenCalledWith(year, month);
    expect(queryClient.getQueryData(queryKey)).toEqual(report);
  });
});
