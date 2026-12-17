// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../../../../api/dashboardV4/dashboardV4Client';
import type { AccountBalanceTrendDto } from '../../../../../api/dashboard-v4/dto/accountBalanceTrendDto';
import { dashboardV4Keys } from '../../../../../api/queryKeys';
import { REPORT_RANGE_TYPES } from '../constants/reportPeriods';
import { useAccountBalanceTrendQuery } from './useAccountBalanceTrendQuery';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

describe('useAccountBalanceTrendQuery', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  it('uses the range type and date in the query key and returns the trend', async () => {
    const trend: AccountBalanceTrendDto = {
      rangeType: REPORT_RANGE_TYPES.HalfYear,
      startDate: '2026-07-01',
      endDate: '2027-01-01',
      dataPoints: [
        { date: '2026-07-31', totalBalance: 1000 },
        { date: '2026-12-31', totalBalance: 1200 },
      ],
    };
    const getTrend = vi
      .spyOn(dashboardV4Client, 'getAccountBalanceTrend')
      .mockResolvedValue(trend);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const queryKey = dashboardV4Keys.reports.accountBalanceTrend(
      REPORT_RANGE_TYPES.HalfYear,
      '2026-12-09',
    );

    function Probe() {
      useAccountBalanceTrendQuery(REPORT_RANGE_TYPES.HalfYear, '2026-12-09');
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
      'account-balance-trend',
      { type: REPORT_RANGE_TYPES.HalfYear, date: '2026-12-09' },
    ]);
    expect(getTrend).toHaveBeenCalledWith(
      REPORT_RANGE_TYPES.HalfYear,
      '2026-12-09',
    );
    expect(queryClient.getQueryData(queryKey)).toEqual(trend);
  });
});
