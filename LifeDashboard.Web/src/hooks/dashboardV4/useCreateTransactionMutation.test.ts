// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { useOnboardingStore } from '../../application/stores/onboardingStore';
import type { CreateTransactionRequest } from '../../api/dashboard-v4/dto/transactionDto';
import { ApiError } from '../../api/dashboardV4/apiError';
import { dashboardV4Keys } from '../../api/queryKeys';
import {
  createTransactionMutationFn,
  useCreateTransactionMutation,
} from './useCreateTransactionMutation';
import {
  CATEGORY_INITIALIZATION_FAILED,
  CATEGORY_INITIALIZATION_PENDING,
} from '../../api/dashboardV4/apiError';

vi.mock('../../api/dashboardV4/dashboardV4Client', () => ({
  dashboardV4Client: {
    createTransaction: vi.fn(),
  },
}));

const mockedCreateTransaction =
  vi.mocked(dashboardV4Client.createTransaction);

const request: CreateTransactionRequest = {
  accountId: 'account-id',
  toAccountId: null,
  categoryId: 'category-id',
  amount: 100,
  transactionType: 'Expense',
  transactionDate: '2026-12-03',
  note: null,
};

describe('createTransactionMutation category initialization guard', () => {
  beforeEach(() => {
    mockedCreateTransaction.mockReset();
    useOnboardingStore.setState({
      status: null,
      initialized: false,
      canRetry: false,
      isLoading: false,
      error: null,
    });
  });

  describe('useCreateTransactionMutation', () => {
    let container: HTMLDivElement;
    let root: Root;

    beforeEach(() => {
      mockedCreateTransaction.mockReset();
      useOnboardingStore.setState({
        status: 'Completed',
        initialized: true,
        canRetry: false,
        isLoading: false,
        error: null,
      });
    });

    afterEach(() => {
      if (root) {
        act(() => root.unmount());
        container.remove();
      }
      vi.restoreAllMocks();
    });

    async function renderProbe(
      queryClient: QueryClient,
      setSubmit: (submit: (request: CreateTransactionRequest) => Promise<unknown>) => void,
    ) {
      container = document.createElement('div');
      document.body.appendChild(container);
      root = createRoot(container);

      function Probe() {
        const mutation = useCreateTransactionMutation();
        setSubmit((requestBody) => mutation.mutateAsync(requestBody));
        return null;
      }

      await act(async () => {
        root.render(
          createElement(
            QueryClientProvider,
            { client: queryClient },
            createElement(Probe),
          ),
        );
      });
    }

    it('passes the request to the client and invalidates transaction queries', async () => {
      const response = {
        id: 'transaction-id',
        note: null,
        amount: 100,
        transactionType: 'Expense' as const,
        transactionDate: request.transactionDate,
        accountId: request.accountId,
        accountName: 'Cash',
        categoryId: request.categoryId,
        categoryName: 'Food',
        toAccountId: null,
        toAccountName: null,
      };
      mockedCreateTransaction.mockResolvedValue(response);
      const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
      });
      const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
      let submit: ((requestBody: CreateTransactionRequest) => Promise<unknown>) | undefined;
      await renderProbe(queryClient, (callback) => {
        submit = callback;
      });

      await act(async () => {
        await submit?.(request);
      });

      expect(mockedCreateTransaction).toHaveBeenCalledWith(request);
      expect(invalidateQueries).toHaveBeenCalledWith({
        queryKey: dashboardV4Keys.transactions.all(),
      });
    });

    it('propagates API errors unchanged', async () => {
      const apiError = new ApiError({
        status: 400,
        type: 'validation',
        title: 'Validation Failed',
        detail: '交易金額必須大於 0。',
      });
      mockedCreateTransaction.mockRejectedValue(apiError);
      const queryClient = new QueryClient({
        defaultOptions: { queries: { retry: false } },
      });
      let submit: ((requestBody: CreateTransactionRequest) => Promise<unknown>) | undefined;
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

  it('allows Completed', async () => {
    useOnboardingStore.setState({
      status: 'Completed',
      initialized: true,
      canRetry: false,
      isLoading: false,
    });
    mockedCreateTransaction.mockResolvedValue({} as never);

    await createTransactionMutationFn(request);

    expect(mockedCreateTransaction).toHaveBeenCalledTimes(1);
  });

  it('allows NotRequired', async () => {
    useOnboardingStore.setState({
      status: 'NotRequired',
      initialized: true,
      canRetry: false,
      isLoading: false,
    });
    mockedCreateTransaction.mockResolvedValue({} as never);

    await createTransactionMutationFn(request);

    expect(mockedCreateTransaction).toHaveBeenCalledTimes(1);
  });

  it('blocks InProgress', async () => {
    useOnboardingStore.setState({
      status: 'InProgress',
      initialized: false,
      canRetry: false,
      isLoading: false,
    });

    await expect(createTransactionMutationFn(request)).rejects.toMatchObject({
      detail: '分類初始化正在進行中，請稍後再試。',
      code: CATEGORY_INITIALIZATION_PENDING,
    });
    expect(mockedCreateTransaction).not.toHaveBeenCalled();
  });

  it('blocks RetryableFailure', async () => {
    useOnboardingStore.setState({
      status: 'RetryableFailure',
      initialized: false,
      canRetry: true,
      isLoading: false,
    });

    await expect(createTransactionMutationFn(request)).rejects.toMatchObject({
      detail: '分類初始化失敗，請先完成初始化重試。',
      code: CATEGORY_INITIALIZATION_FAILED,
    });
    expect(mockedCreateTransaction).not.toHaveBeenCalled();
  });
});
