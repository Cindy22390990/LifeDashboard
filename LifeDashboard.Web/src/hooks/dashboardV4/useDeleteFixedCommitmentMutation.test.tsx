// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { ApiError } from '../../api/dashboardV4/apiError';
import { dashboardV4Keys } from '../../api/queryKeys';
import { useDeleteFixedCommitmentMutation } from './useDeleteFixedCommitmentMutation';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const commitmentId = 'commitment-id';

describe('useDeleteFixedCommitmentMutation', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  it('deletes the fixed commitment and invalidates its query', async () => {
    const deleteFixedCommitment = vi
      .spyOn(dashboardV4Client, 'deleteFixedCommitment')
      .mockResolvedValue();
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    let submit: (() => Promise<void>) | undefined;

    function Probe() {
      const mutation = useDeleteFixedCommitmentMutation();
      submit = () => mutation.mutateAsync(commitmentId);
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

    expect(deleteFixedCommitment).toHaveBeenCalledWith(commitmentId);
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.fixedCommitments.all(),
    });
  });

  it('propagates API errors from the V4 client', async () => {
    const apiError = new ApiError({
      status: 404,
      type: 'not-found',
      title: 'Not Found',
      detail: '找不到指定的固定責任。',
    });
    vi.spyOn(dashboardV4Client, 'deleteFixedCommitment')
      .mockRejectedValue(apiError);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    let submit: (() => Promise<void>) | undefined;

    function Probe() {
      const mutation = useDeleteFixedCommitmentMutation();
      submit = () => mutation.mutateAsync(commitmentId);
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
