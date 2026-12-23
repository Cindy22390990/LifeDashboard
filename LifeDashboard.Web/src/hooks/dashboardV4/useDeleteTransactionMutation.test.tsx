// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { ApiError } from '../../api/dashboardV4/apiError';
import { dashboardV4Keys } from '../../api/queryKeys';
import { useDeleteTransactionMutation } from './useDeleteTransactionMutation';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const transactionId = 'transaction-id';

describe('useDeleteTransactionMutation', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  it('deletes the transaction and invalidates transaction-related queries', async () => {
    const deleteTransaction = vi
      .spyOn(dashboardV4Client, 'deleteTransaction')
      .mockResolvedValue();
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    let submit: (() => Promise<void>) | undefined;

    function Probe() {
      const mutation = useDeleteTransactionMutation();
      submit = () => mutation.mutateAsync(transactionId);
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

    expect(deleteTransaction).toHaveBeenCalledWith(transactionId);
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.transactions.all(),
    });
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.home(),
    });
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.dashboard.all(),
    });
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.accounts.all(),
    });
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.me.assets(),
    });
  });

  it('propagates API errors unchanged', async () => {
    const apiError = new ApiError({
      status: 409,
      type: 'conflict',
      title: 'Conflict',
      detail: '關聯目標的交易不可直接刪除。',
    });
    vi.spyOn(dashboardV4Client, 'deleteTransaction')
      .mockRejectedValue(apiError);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    let submit: (() => Promise<void>) | undefined;

    function Probe() {
      const mutation = useDeleteTransactionMutation();
      submit = () => mutation.mutateAsync(transactionId);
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
  });
});
