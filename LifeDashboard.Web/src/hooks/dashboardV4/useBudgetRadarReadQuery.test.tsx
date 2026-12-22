// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { BudgetRadarReadDto } from '../../api/dashboard-v4/dto/budgetRadarReadDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { useBudgetRadarReadQuery } from './useBudgetRadarReadQuery';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const currentDate = '2026-12-08';
const radarReadDto: BudgetRadarReadDto = {
  dailySafeLimit: 100,
  todaySpent: 20,
  todayRemaining: 80,
  remainingDays: 10,
  totalLivingBudget: 1000,
  remainingLivingBudget: 800,
  uncategorizedExpenseAmount: 0,
  asOfDate: currentDate,
  periodStartDate: '2026-12-05',
  periodEndDate: '2027-01-04',
  recordedIncome: 1200,
  fixedCommitmentTotal: 200,
  activeFixedCommitments: [],
  periodLivingExpense: 200,
  uncategorizedExpenseCount: 0,
  goalPurchaseExpenseTotal: null,
  goalPurchaseCount: null,
};

describe('useBudgetRadarReadQuery', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  it('fetches Radar data for the requested date under its date-specific query key', async () => {
    const getBudgetRadar = vi
      .spyOn(dashboardV4Client, 'getBudgetRadar')
      .mockResolvedValue(radarReadDto);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    let selectedIncome: number | undefined;

    function Probe() {
      selectedIncome = useBudgetRadarReadQuery(currentDate).data?.recordedIncome;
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
        queryClient.getQueryState(dashboardV4Keys.budget.radar(currentDate))?.status,
      ).toBe('success');
    });

    expect(getBudgetRadar).toHaveBeenCalledWith(currentDate);
    expect(queryClient.getQueryData(dashboardV4Keys.budget.radar(currentDate)))
      .toEqual(radarReadDto);
    await vi.waitFor(() => {
      expect(selectedIncome).toBe(1200);
    });
  });
});
