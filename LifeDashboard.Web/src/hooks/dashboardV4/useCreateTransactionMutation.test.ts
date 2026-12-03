// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { useOnboardingStore } from '../../application/stores/onboardingStore';
import type { CreateTransactionRequest } from '../../api/dashboard-v4/dto/transactionDto';
import { createTransactionMutationFn } from './useCreateTransactionMutation';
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
