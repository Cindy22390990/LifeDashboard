// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../api/dashboardV4/apiError';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { dashboardV4Keys } from '../../api/queryKeys';
import { useDeleteGoalMutation } from './useDeleteGoalMutation';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const goalId = 42;

describe('useDeleteGoalMutation', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  it('deletes the goal and invalidates goals summary and budget radar queries', async () => {
    const deleteGoal = vi.spyOn(dashboardV4Client, 'deleteGoal').mockResolvedValue();
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    let submit: (() => Promise<void>) | undefined;

    function Probe() {
      const mutation = useDeleteGoalMutation();
      submit = () => mutation.mutateAsync(goalId);
      return null;
    }

    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <Probe />
        </QueryClientProvider>,
      );
    });

    await act(async () => {
      await submit?.();
    });

    expect(deleteGoal).toHaveBeenCalledWith(goalId);
    expect(invalidateQueries).toHaveBeenCalledTimes(2);
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.plan.goals(),
    });
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.budget.radarAll(),
    });
  });

  it('propagates API errors from the V4 client', async () => {
    const apiError = new ApiError({
      status: 409,
      type: 'conflict',
      title: 'Conflict',
      detail: '目標目前無法刪除。',
    });
    vi.spyOn(dashboardV4Client, 'deleteGoal').mockRejectedValue(apiError);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    let submit: (() => Promise<void>) | undefined;

    function Probe() {
      const mutation = useDeleteGoalMutation();
      submit = () => mutation.mutateAsync(goalId);
      return null;
    }

    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <Probe />
        </QueryClientProvider>,
      );
    });

    let caughtError: unknown;
    await act(async () => {
      try {
        await submit?.();
      } catch (error) {
        caughtError = error;
      }
    });

    expect(caughtError).toBe(apiError);
    expect(invalidateQueries).not.toHaveBeenCalled();
  });
});
