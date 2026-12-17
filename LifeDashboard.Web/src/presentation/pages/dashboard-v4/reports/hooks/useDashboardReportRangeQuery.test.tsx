// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../../../../api/dashboardV4/dashboardV4Client';
import type { MonthlyReportDto } from '../../../../../api/dashboard-v4/dto/monthlyReportDto';
import { dashboardV4Keys } from '../../../../../api/queryKeys';
import { REPORT_RANGE_TYPES } from '../constants/reportPeriods';
import { useDashboardReportRangeQuery } from './useDashboardReportRangeQuery';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const type = REPORT_RANGE_TYPES.HalfYear;
const date = '2026-12-09';
const report: MonthlyReportDto = {
  year: 2026,
  month: 7,
  totalIncome: 5000,
  totalExpense: 2500,
  balance: 2500,
  categories: [],
  dailyExpenses: [],
};

describe('useDashboardReportRangeQuery', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  it('uses a type-and-date query key and returns the API report', async () => {
    const getReportRange = vi
      .spyOn(dashboardV4Client, 'getReportRange')
      .mockResolvedValue(report);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const queryKey = dashboardV4Keys.reports.range(type, date);

    function Probe() {
      useDashboardReportRangeQuery(type, date);
      return null;
    }

    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <Probe />
        </QueryClientProvider>,
      );
    });

    await vi.waitFor(() => {
      expect(queryClient.getQueryState(queryKey)?.status).toBe('success');
    });

    expect(queryKey).toEqual([
      'v4',
      'reports',
      'range',
      { type, date },
    ]);
    expect(getReportRange).toHaveBeenCalledWith(type, date);
    expect(queryClient.getQueryData(queryKey)).toEqual(report);
  });
});
