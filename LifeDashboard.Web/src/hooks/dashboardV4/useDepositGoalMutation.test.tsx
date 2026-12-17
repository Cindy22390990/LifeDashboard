// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { ApiError } from '../../api/dashboardV4/apiError';
import type { GoalDepositRequestDto } from '../../api/dashboard-v4/dto/goalsMutationDto';
import type { GoalReadDto } from '../../api/dashboard-v4/dto/goalsReadDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { useDepositGoalMutation } from './useDepositGoalMutation';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const request: GoalDepositRequestDto = {
  amount: 1250,
  fromAccountId: 'source-account',
  toAccountId: 'goal-account',
  note: 'Monthly savings',
};

const response: GoalReadDto = {
  id: 8,
  name: 'Emergency fund',
  targetAmount: 100000,
  currentAmount: 1250,
  tier: 1,
  goalType: 1,
  status: 1,
  note: '',
  completedDate: null,
};

describe('useDepositGoalMutation', () => {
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
      submit: (id: number, body: GoalDepositRequestDto) => Promise<GoalReadDto>,
    ) => void,
  ) {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    function Probe() {
      const mutation = useDepositGoalMutation();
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

  it('sends the goal deposit and invalidates goals, transactions, and account data', async () => {
    const depositGoal = vi
      .spyOn(dashboardV4Client, 'depositGoal')
      .mockResolvedValue(response);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    let submit:
      | ((id: number, body: GoalDepositRequestDto) => Promise<GoalReadDto>)
      | undefined;
    await renderProbe(queryClient, (callback) => {
      submit = callback;
    });

    let result: GoalReadDto | undefined;
    await act(async () => {
      result = await submit?.(8, request);
    });

    expect(depositGoal).toHaveBeenCalledWith(8, request);
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.plan.goals(),
    });
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.transactions.all(),
    });
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.home(),
    });
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.accounts.all(),
    });
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.me.assets(),
    });
    expect(result).toEqual(response);
  });

  it('propagates API errors unchanged', async () => {
    const apiError = new ApiError({
      status: 409,
      type: 'conflict',
      title: 'Conflict',
      detail: '存款金額超過帳戶餘額。',
    });
    vi.spyOn(dashboardV4Client, 'depositGoal').mockRejectedValue(apiError);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    let submit:
      | ((id: number, body: GoalDepositRequestDto) => Promise<GoalReadDto>)
      | undefined;
    await renderProbe(queryClient, (callback) => {
      submit = callback;
    });

    let caughtError: unknown;
    await act(async () => {
      try {
        await submit?.(8, request);
      } catch (error) {
        caughtError = error;
      }
    });

    expect(caughtError).toBe(apiError);
  });
});
