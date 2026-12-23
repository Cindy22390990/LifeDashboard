// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { FixedCommitmentSummaryDto } from '../../api/dashboard-v4/dto/fixedCommitmentsReadDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { useFixedCommitmentSummaryQuery } from './useFixedCommitmentSummaryQuery';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const month = '2027-04';
const summary: FixedCommitmentSummaryDto = {
  month,
  totalAmount: 390,
  paidAmount: 0,
  paidCount: 0,
  pendingAmount: 0,
  pendingCount: 0,
  items: [{
    id: 'commitment-id',
    name: 'Streaming',
    amount: 390,
    dueDay: 10,
  }],
};

describe('useFixedCommitmentSummaryQuery', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  it('fetches the summary with a month-specific query key', async () => {
    const getSummary = vi
      .spyOn(dashboardV4Client, 'getFixedCommitmentSummary')
      .mockResolvedValue(summary);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const queryKey = dashboardV4Keys.fixedCommitments.summary(month);

    function Probe() {
      useFixedCommitmentSummaryQuery(month);
      return null;
    }

    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <Probe />
        </QueryClientProvider>,
      );
    });
    await vi.waitFor(() => {
      expect(queryClient.getQueryState(queryKey)?.status).toBe('success');
    });

    expect(getSummary).toHaveBeenCalledWith(month);
    expect(queryClient.getQueryData(queryKey)).toEqual(summary);
    expect(queryKey).toContain(month);
  });
});
