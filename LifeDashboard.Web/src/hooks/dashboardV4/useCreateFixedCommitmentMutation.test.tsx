// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { ApiError } from '../../api/dashboardV4/apiError';
import type { FixedCommitmentReadDto } from '../../api/dashboard-v4/dto/fixedCommitmentsReadDto';
import type { CreateFixedCommitmentRequestDto } from '../../api/dashboard-v4/dto/fixedCommitmentMutationDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { useCreateFixedCommitmentMutation } from './useCreateFixedCommitmentMutation';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const request: CreateFixedCommitmentRequestDto = {
  name: 'Rent',
  monthlyAmount: 12000,
  commitmentType: 1,
  startMonth: '2026-12-01',
  endMonth: null,
  dueDay: 5,
};

const createdCommitment: FixedCommitmentReadDto = {
  id: 'commitment-id',
  ...request,
};

describe('useCreateFixedCommitmentMutation', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  it('creates through the V4 client and invalidates fixed commitments', async () => {
    const createFixedCommitment = vi
      .spyOn(dashboardV4Client, 'createFixedCommitment')
      .mockResolvedValue(createdCommitment);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    let submit: (() => Promise<FixedCommitmentReadDto>) | undefined;

    function Probe() {
      const mutation = useCreateFixedCommitmentMutation();
      submit = () => mutation.mutateAsync(request);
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

    let result: FixedCommitmentReadDto | undefined;
    await act(async () => {
      result = await submit?.();
    });

    expect(createFixedCommitment).toHaveBeenCalledWith(request);
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.fixedCommitments.all(),
    });
    expect(result).toEqual(createdCommitment);
  });

  it('propagates API errors from the V4 client', async () => {
    const apiError = new ApiError({
      status: 400,
      type: 'validation',
      title: 'Validation Failed',
      detail: '每月金額必須大於 0。',
    });
    vi.spyOn(dashboardV4Client, 'createFixedCommitment')
      .mockRejectedValue(apiError);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    let submit: (() => Promise<FixedCommitmentReadDto>) | undefined;

    function Probe() {
      const mutation = useCreateFixedCommitmentMutation();
      submit = () => mutation.mutateAsync(request);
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
