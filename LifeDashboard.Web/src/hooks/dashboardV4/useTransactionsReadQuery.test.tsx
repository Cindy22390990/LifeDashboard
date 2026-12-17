// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { ApiError } from '../../api/dashboardV4/apiError';
import type { TransactionListResponseDto } from '../../api/dashboard-v4/dto/transactionDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { useTransactionsReadQuery } from './useTransactionsReadQuery';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const filter = { year: 2026, month: 12 };
const response: TransactionListResponseDto = {
  totalIncome: 45000,
  totalExpense: 12450,
  items: [{
    id: 'transaction-id',
    note: '午餐',
    amount: 350,
    transactionType: 'Expense',
    transactionDate: '2026-12-03',
    accountId: 'account-id',
    accountName: '現金',
    categoryId: 'category-id',
    categoryName: '餐飲',
    toAccountId: null,
    toAccountName: null,
  }],
};

describe('useTransactionsReadQuery', () => {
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
    expectedStatus: 'success' | 'error',
  ) {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    function Probe() {
      useTransactionsReadQuery(filter);
      return null;
    }

    const expectedQueryKey = [
      ...dashboardV4Keys.transactions.list({ ...filter, pageSize: 20 }),
      'infinite',
    ] as const;
    await act(async () => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <Probe />
        </QueryClientProvider>,
      );
    });

    let query = queryClient.getQueryCache().getAll()[0];
    await vi.waitFor(() => {
      query = queryClient.getQueryCache().getAll()[0];
      expect(query?.state.status).toBe(expectedStatus);
    });
    expect(query?.queryKey).toEqual(expectedQueryKey);
    return query;
  }

  it('fetches the first page from the V4 client and exposes the response', async () => {
    const getTransactions = vi
      .spyOn(dashboardV4Client, 'getTransactions')
      .mockResolvedValue(response);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    const query = await renderProbe(queryClient, 'success');

    expect(getTransactions).toHaveBeenCalledWith({
      ...filter,
      pageSize: 20,
      page: 1,
    });
    expect(query?.state.data).toEqual({
      pages: [response],
      pageParams: [1],
    });
  });

  it('exposes API errors through the React Query result', async () => {
    const apiError = new ApiError({
      status: 500,
      type: 'server-error',
      title: 'Server Error',
      detail: '交易資料讀取失敗。',
    });
    vi.spyOn(dashboardV4Client, 'getTransactions').mockRejectedValue(apiError);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    const query = await renderProbe(queryClient, 'error');

    expect(query?.state.error).toBe(apiError);
  });
});
