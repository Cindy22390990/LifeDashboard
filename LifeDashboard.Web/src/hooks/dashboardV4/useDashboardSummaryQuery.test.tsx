// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { DashboardSummaryDto } from '../../api/dashboard-v4/dto/dashboardSummaryDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { useDashboardSummaryQuery } from './useDashboardSummaryQuery';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const summary: DashboardSummaryDto = {
  totalAssets: 12000,
  monthlyIncome: 5000,
  monthlyExpense: 2500,
};

describe('useDashboardSummaryQuery', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  it('fetches the summary with the Dashboard query key and maps the response', async () => {
    const getDashboardSummary = vi
      .spyOn(dashboardV4Client, 'getDashboardSummary')
      .mockResolvedValue(summary);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    function Probe() {
      useDashboardSummaryQuery();
      return null;
    }

    await act(async () => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <Probe />
        </QueryClientProvider>,
      );
    });

    await vi.waitFor(() => {
      expect(
        queryClient.getQueryState(dashboardV4Keys.dashboard.summary())?.status,
      ).toBe('success');
    });

    expect(getDashboardSummary).toHaveBeenCalledOnce();
    expect(queryClient.getQueryData(dashboardV4Keys.dashboard.summary()))
      .toEqual(summary);
  });
});
