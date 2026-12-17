// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { ApiError } from '../../api/dashboardV4/apiError';
import type { GoalPurchaseRequestDto } from '../../api/dashboard-v4/dto/goalsMutationDto';
import type { GoalReadDto } from '../../api/dashboard-v4/dto/goalsReadDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { invalidateAfterTransactionWrite } from './invalidateAfterTransactionWrite';
import { usePurchaseGoalMutation } from './usePurchaseGoalMutation';

vi.mock('./invalidateAfterTransactionWrite', () => ({
  invalidateAfterTransactionWrite: vi.fn().mockResolvedValue(undefined),
}));

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const request: GoalPurchaseRequestDto = {
  actualAmount: 75,
  accountId: 'account-id',
  categoryId: 'category-id',
  note: 'Purchase note',
};

const purchasedGoal: GoalReadDto = {
  id: 1,
  name: 'New laptop',
  targetAmount: 1000,
  currentAmount: 100,
  tier: 3,
  goalType: 2,
  status: 2,
  note: '',
  completedDate: '2026-12-07',
};

describe('usePurchaseGoalMutation', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
    vi.mocked(invalidateAfterTransactionWrite).mockClear();
  });

  async function renderProbe(
    queryClient: QueryClient,
    setSubmit: (
      submit: (id: number, body: GoalPurchaseRequestDto) => Promise<GoalReadDto>,
    ) => void,
  ) {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    function Probe() {
      const mutation = usePurchaseGoalMutation();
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

  it('sends the purchase payload and invalidates affected queries on success', async () => {
    const purchaseGoal = vi
      .spyOn(dashboardV4Client, 'purchaseGoal')
      .mockResolvedValue(purchasedGoal);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    let submit:
      | ((id: number, body: GoalPurchaseRequestDto) => Promise<GoalReadDto>)
      | undefined;
    await renderProbe(queryClient, (callback) => {
      submit = callback;
    });

    let result: GoalReadDto | undefined;
    await act(async () => {
      result = await submit?.(1, request);
    });

    expect(purchaseGoal).toHaveBeenCalledWith(1, request);
    expect(request).toEqual({
      actualAmount: 75,
      accountId: 'account-id',
      categoryId: 'category-id',
      note: 'Purchase note',
    });
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.plan.goals(),
    });
    expect(invalidateAfterTransactionWrite).toHaveBeenCalledWith(queryClient);
    expect(result).toEqual(purchasedGoal);
  });

  it('propagates API errors unchanged', async () => {
    const apiError = new ApiError({
      status: 409,
      type: 'conflict',
      title: 'Conflict',
      detail: '帳戶餘額不足。',
    });
    vi.spyOn(dashboardV4Client, 'purchaseGoal').mockRejectedValue(apiError);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    let submit:
      | ((id: number, body: GoalPurchaseRequestDto) => Promise<GoalReadDto>)
      | undefined;
    await renderProbe(queryClient, (callback) => {
      submit = callback;
    });

    let caughtError: unknown;
    await act(async () => {
      try {
        await submit?.(1, request);
      } catch (error) {
        caughtError = error;
      }
    });

    expect(caughtError).toBe(apiError);
  });
});
