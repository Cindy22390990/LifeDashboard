// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { useOnboardingStore } from '../../application/stores/onboardingStore';
import type { QuickCreateTransactionRequest } from '../../api/dashboard-v4/dto/transactionDto';
import { quickCreateTransactionMutationFn } from './useQuickCreateTransactionMutation';
import {
  CATEGORY_INITIALIZATION_FAILED,
  CATEGORY_INITIALIZATION_PENDING,
} from '../../api/dashboardV4/apiError';

vi.mock('../../api/dashboardV4/dashboardV4Client', () => ({
  dashboardV4Client: {
    quickCreate: vi.fn(),
  },
}));

const mockedQuickCreate =
  vi.mocked(dashboardV4Client.quickCreate);

const request: QuickCreateTransactionRequest = {
  amount: 100,
  note: null,
  transactionType: 'Expense',
};

describe('quickCreateTransactionMutation category initialization guard', () => {
  beforeEach(() => {
    mockedQuickCreate.mockReset();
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
    mockedQuickCreate.mockResolvedValue({} as never);

    await quickCreateTransactionMutationFn(request);

    expect(mockedQuickCreate).toHaveBeenCalledTimes(1);
  });

  it('allows NotRequired', async () => {
    useOnboardingStore.setState({
      status: 'NotRequired',
      initialized: true,
      canRetry: false,
      isLoading: false,
    });
    mockedQuickCreate.mockResolvedValue({} as never);

    await quickCreateTransactionMutationFn(request);

    expect(mockedQuickCreate).toHaveBeenCalledTimes(1);
  });

  it('blocks InProgress', async () => {
    useOnboardingStore.setState({
      status: 'InProgress',
      initialized: false,
      canRetry: false,
      isLoading: false,
    });

    await expect(quickCreateTransactionMutationFn(request)).rejects.toMatchObject({
      detail: '分類初始化正在進行中，請稍後再試。',
      code: CATEGORY_INITIALIZATION_PENDING,
    });
    expect(mockedQuickCreate).not.toHaveBeenCalled();
  });

  it('blocks RetryableFailure', async () => {
    useOnboardingStore.setState({
      status: 'RetryableFailure',
      initialized: false,
      canRetry: true,
      isLoading: false,
    });

    await expect(quickCreateTransactionMutationFn(request)).rejects.toMatchObject({
      detail: '分類初始化失敗，請先完成初始化重試。',
      code: CATEGORY_INITIALIZATION_FAILED,
    });
    expect(mockedQuickCreate).not.toHaveBeenCalled();
  });
});
