// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { ApiError } from '../../api/dashboardV4/apiError';
import type { UpdateGoalRequestDto } from '../../api/dashboard-v4/dto/goalsMutationDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { useUpdateGoalMutation } from './useUpdateGoalMutation';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const request: UpdateGoalRequestDto = {
  name: 'Updated emergency fund',
  targetAmount: 125000,
  tier: 2,
  goalType: 1,
  note: 'Updated note',
};

describe('useUpdateGoalMutation', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  async function renderProbe(
    queryClient: QueryClient,
    setSubmit: (
      submit: (id: number, body: UpdateGoalRequestDto) => Promise<void>,
    ) => void,
  ) {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    function Probe() {
      const mutation = useUpdateGoalMutation();
      setSubmit((id, body) => mutation.mutateAsync({ id, request: body }));
      return null;
    }

    await act(async () => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <Probe />
        </QueryClientProvider>,
      );
    });
  }

  it('calls the V4 client with the Update payload and invalidates goals and budget radar', async () => {
    const updateGoal = vi
      .spyOn(dashboardV4Client, 'updateGoal')
      .mockResolvedValue(undefined);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    let submit:
      | ((id: number, body: UpdateGoalRequestDto) => Promise<void>)
      | undefined;
    await renderProbe(queryClient, (callback) => {
      submit = callback;
    });

    await act(async () => {
      await submit?.(7, request);
    });

    expect(updateGoal).toHaveBeenCalledWith(7, {
      name: 'Updated emergency fund',
      targetAmount: 125000,
      tier: 2,
      goalType: 1,
      note: 'Updated note',
    });
    expect(invalidateQueries).toHaveBeenCalledTimes(2);
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.plan.goals(),
    });
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.budget.radarAll(),
    });
  });

  it('propagates API errors unchanged', async () => {
    const apiError = new ApiError({
      status: 400,
      type: 'validation',
      title: 'Validation Failed',
      detail: '目標資料無效。',
    });
    vi.spyOn(dashboardV4Client, 'updateGoal').mockRejectedValue(apiError);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    let submit:
      | ((id: number, body: UpdateGoalRequestDto) => Promise<void>)
      | undefined;
    await renderProbe(queryClient, (callback) => {
      submit = callback;
    });

    let caughtError: unknown;
    await act(async () => {
      try {
        await submit?.(7, request);
      } catch (error) {
        caughtError = error;
      }
    });

    expect(caughtError).toBe(apiError);
    expect(invalidateQueries).not.toHaveBeenCalled();
  });
});
