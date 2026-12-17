// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { GoalReadDto } from '../../api/dashboard-v4/dto/goalsReadDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { useGoalsReadQuery } from './useGoalsReadQuery';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const response: GoalReadDto[] = [{
  id: 1,
  name: '緊急預備金',
  targetAmount: 100000,
  currentAmount: 45000,
  tier: 1,
  goalType: 1,
  status: 1,
  note: '',
  completedDate: null,
}];

describe('useGoalsReadQuery', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  it('fetches goals from the V4 client using the existing query key', async () => {
    const getGoals = vi
      .spyOn(dashboardV4Client, 'getGoals')
      .mockResolvedValue(response);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    function Probe() {
      useGoalsReadQuery();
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
      expect(queryClient.getQueryCache().getAll()[0]?.state.status).toBe('success');
    });

    expect(getGoals).toHaveBeenCalledOnce();
    expect(queryClient.getQueryCache().getAll()[0]?.queryKey)
      .toEqual(dashboardV4Keys.plan.goals());
    expect(queryClient.getQueryCache().getAll()[0]?.state.data).toEqual(response);
  });
});
