// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  ApiError,
  CATEGORY_INITIALIZATION_FAILED,
  CATEGORY_INITIALIZATION_PENDING,
} from '../../../../api/dashboardV4/apiError';
import { useOnboardingStore } from '../../../../application/stores/onboardingStore';
import { TransactionBottomSheet } from './TransactionBottomSheet';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const mutation = {
  isPending: false,
  error: undefined as ApiError | undefined,
  reset: vi.fn(),
  mutate: vi.fn(),
};

vi.mock('../../../../hooks/dashboardV4/useAccountsReadQuery', () => ({
  useAccountsReadQuery: () => ({
    data: { items: [{ id: 'account-id', name: 'Cashflow' }] },
    isLoading: false,
    isError: false,
    refetch: vi.fn(),
  }),
}));

vi.mock('../../../../hooks/dashboardV4/useCategoriesReadQuery', () => ({
  useCategoriesReadQuery: () => ({
    data: [],
    isLoading: false,
    isError: false,
  }),
}));

vi.mock('../../../../hooks/dashboardV4/useCreateTransactionMutation', () => ({
  useCreateTransactionMutation: () => mutation,
}));

describe('TransactionBottomSheet initialization errors', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    mutation.error = undefined;
    mutation.reset.mockReset();
    mutation.mutate.mockReset();
    useOnboardingStore.setState({
      status: null,
      initialized: false,
      canRetry: false,
      isLoading: false,
      error: null,
    });
  });

  async function renderSheet() {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => {
      root.render(<TransactionBottomSheet onClose={vi.fn()} />);
    });
  }

  function cleanup() {
    act(() => root.unmount());
    container.remove();
  }

  it('shows pending message and hides general error', async () => {
    mutation.error = new ApiError({
      status: 409,
      type: 'category-initialization',
      title: 'Pending',
      detail: '一般交易錯誤文案不應顯示',
      code: CATEGORY_INITIALIZATION_PENDING,
    });

    await renderSheet();

    expect(container.textContent).toContain('分類初始化尚未完成');
    expect(container.textContent).not.toContain('一般交易錯誤文案不應顯示');
    expect(
      Array.from(container.querySelectorAll('button'))
        .some((button) => button.textContent === 'Retry'),
    ).toBe(false);
    expect(mutation.mutate).not.toHaveBeenCalled();
    cleanup();
  });

  it('shows failed message and retry button that calls retryInitialization', async () => {
    const retryInitialization = vi.fn().mockResolvedValue(undefined);
    useOnboardingStore.setState({
      status: 'RetryableFailure',
      initialized: false,
      canRetry: true,
      isLoading: false,
      retryInitialization,
    });
    mutation.error = new ApiError({
      status: 409,
      type: 'category-initialization',
      title: 'Failed',
      detail: '一般交易錯誤文案不應顯示',
      code: CATEGORY_INITIALIZATION_FAILED,
    });

    await renderSheet();

    expect(container.textContent).toContain('分類初始化失敗');
    const retryButton = Array.from(container.querySelectorAll('button'))
      .find((button) => button.textContent === 'Retry');
    expect(retryButton).toBeDefined();

    await act(async () => {
      retryButton?.click();
    });
    expect(retryInitialization).toHaveBeenCalledTimes(1);
    expect(mutation.mutate).not.toHaveBeenCalled();
    cleanup();
  });

  it('retry success does not resubmit transaction', async () => {
    const retryInitialization = vi.fn(async () => {
      useOnboardingStore.setState({
        status: 'Completed',
        initialized: true,
        canRetry: false,
        isLoading: false,
        error: null,
      });
    });
    useOnboardingStore.setState({
      status: 'RetryableFailure',
      initialized: false,
      canRetry: true,
      isLoading: false,
      retryInitialization,
    });
    mutation.error = new ApiError({
      status: 409,
      type: 'category-initialization',
      title: 'Failed',
      detail: '一般交易錯誤文案不應顯示',
      code: CATEGORY_INITIALIZATION_FAILED,
    });

    await renderSheet();
    const retryButton = Array.from(container.querySelectorAll('button'))
      .find((button) => button.textContent === 'Retry');

    await act(async () => {
      retryButton?.click();
    });

    expect(retryInitialization).toHaveBeenCalledTimes(1);
    expect(useOnboardingStore.getState().status).toBe('Completed');
    expect(mutation.mutate).not.toHaveBeenCalled();
    cleanup();
  });

  it('preserves general API error handling', async () => {
    mutation.error = new ApiError({
      status: 400,
      type: 'validation',
      title: 'Validation',
      detail: '一般交易 API 錯誤',
    });

    await renderSheet();

    expect(container.textContent).toContain('無法新增交易，請稍後再試');
    expect(container.textContent).not.toContain('分類初始化尚未完成');
    expect(container.textContent).not.toContain('分類初始化失敗');
    cleanup();
  });
});
