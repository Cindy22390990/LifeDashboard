// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { ApiError } from '../../api/dashboardV4/apiError';
import type { FixedCommitmentReadDto } from '../../api/dashboard-v4/dto/fixedCommitmentsReadDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { useFixedCommitmentsReadQuery } from './useFixedCommitmentsReadQuery';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const fixedCommitments: FixedCommitmentReadDto[] = [
  {
    id: 'commitment-id',
    name: 'Rent',
    monthlyAmount: 12000,
    commitmentType: 1,
    startMonth: '2026-01-01',
    endMonth: null,
    dueDay: 5,
  },
];

describe('useFixedCommitmentsReadQuery', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  async function renderProbe(queryClient: QueryClient) {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    function Probe() {
      useFixedCommitmentsReadQuery();
      return null;
    }

    await act(async () => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <Probe />
        </QueryClientProvider>,
      );
      await vi.waitFor(() => {
        expect(
          queryClient.getQueryState(dashboardV4Keys.fixedCommitments.all())?.status,
        ).not.toBe('pending');
      });
    });
  }

  it('fetches and returns fixed commitments from the V4 client', async () => {
    const getFixedCommitments = vi
      .spyOn(dashboardV4Client, 'getFixedCommitments')
      .mockResolvedValue(fixedCommitments);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    await renderProbe(queryClient);

    expect(getFixedCommitments).toHaveBeenCalledOnce();
    expect(queryClient.getQueryData(dashboardV4Keys.fixedCommitments.all()))
      .toEqual(fixedCommitments);
  });

  it('exposes API errors through the query result', async () => {
    const apiError = new ApiError({
      status: 500,
      type: 'server-error',
      title: 'Server Error',
      detail: '無法載入固定責任。',
    });
    vi.spyOn(dashboardV4Client, 'getFixedCommitments')
      .mockRejectedValue(apiError);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    await renderProbe(queryClient);

    expect(queryClient.getQueryState(dashboardV4Keys.fixedCommitments.all())?.error)
      .toBe(apiError);
  });
});
