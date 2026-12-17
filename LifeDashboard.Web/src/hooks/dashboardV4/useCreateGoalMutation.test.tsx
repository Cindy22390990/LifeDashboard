// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { ApiError } from '../../api/dashboardV4/apiError';
import type { CreateGoalRequestDto } from '../../api/dashboard-v4/dto/goalsMutationDto';
import type { GoalReadDto } from '../../api/dashboard-v4/dto/goalsReadDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { useCreateGoalMutation } from './useCreateGoalMutation';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const request: CreateGoalRequestDto = {
  name: 'Emergency fund',
  targetAmount: 100000,
  tier: 1,
  goalType: 1,
  note: '',
};

const createdGoal: GoalReadDto = {
  id: 1,
  ...request,
  currentAmount: 0,
  status: 1,
  completedDate: null,
};

describe('useCreateGoalMutation', () => {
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
    setSubmit: (submit: (body: CreateGoalRequestDto) => Promise<GoalReadDto>) => void,
  ) {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    function Probe() {
      const mutation = useCreateGoalMutation();
      setSubmit((body) => mutation.mutateAsync(body));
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

  it('calls the V4 client and invalidates the Goals query', async () => {
    const createGoal = vi
      .spyOn(dashboardV4Client, 'createGoal')
      .mockResolvedValue(createdGoal);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    let submit: ((body: CreateGoalRequestDto) => Promise<GoalReadDto>) | undefined;
    await renderProbe(queryClient, (callback) => {
      submit = callback;
    });

    let result: GoalReadDto | undefined;
    await act(async () => {
      result = await submit?.(request);
    });

    expect(createGoal).toHaveBeenCalledWith(request);
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.plan.goals(),
    });
    expect(result).toEqual(createdGoal);
  });

  it('propagates API errors unchanged', async () => {
    const apiError = new ApiError({
      status: 400,
      type: 'validation',
      title: 'Validation Failed',
      detail: '目標名稱無效。',
    });
    vi.spyOn(dashboardV4Client, 'createGoal').mockRejectedValue(apiError);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    let submit: ((body: CreateGoalRequestDto) => Promise<GoalReadDto>) | undefined;
    await renderProbe(queryClient, (callback) => {
      submit = callback;
    });

    let caughtError: unknown;
    await act(async () => {
      try {
        await submit?.(request);
      } catch (error) {
        caughtError = error;
      }
    });

    expect(caughtError).toBe(apiError);
  });
});
