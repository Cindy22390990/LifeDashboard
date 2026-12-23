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

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const categories = [
  { id: 'transport', name: 'Transport', icon: 'T', supportsExpense: true },
  { id: 'dining', name: 'Dining', icon: 'D', supportsExpense: true },
];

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
    data: categories,
    isLoading: false,
    isError: false,
  }),
}));

vi.mock('../../../../hooks/dashboardV4/usePreferenceQuery', () => ({
  usePreferenceQuery: () => ({
    data: { defaultExpenseAccountId: null, defaultExpenseCategoryId: 'dining' },
  }),
}));

vi.mock('../../../../hooks/dashboardV4/useCreateTransactionMutation', () => ({
  useCreateTransactionMutation: () => mutation,
}));

describe('TransactionBottomSheet initialization errors', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    mutation.isPending = false;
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

  async function renderSheet(onClose = vi.fn()) {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => {
      root.render(<TransactionBottomSheet onClose={onClose} />);
    });
    return onClose;
  }

  function setValue(element: HTMLInputElement, value: string) {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )?.set;
    act(() => {
      setter?.call(element, value);
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  function getButton(label: string): HTMLButtonElement {
    const button = Array.from(container.querySelectorAll('button'))
      .find((candidate) => candidate.textContent?.trim() === label);
    if (!button) throw new Error(`Button not found: ${label}`);
    return button;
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

  it('submits a valid transaction and closes after success', async () => {
    const onClose = vi.fn();
    await renderSheet(onClose);

    act(() => getButton('收入').click());
    const amountInput = container.querySelector<HTMLInputElement>(
      'input[type="number"]',
    );
    const dateInput = container.querySelector<HTMLInputElement>(
      'input[type="date"]',
    );
    expect(amountInput).not.toBeNull();
    expect(dateInput).not.toBeNull();
    setValue(amountInput!, '125');

    act(() => getButton('新增').click());

    expect(mutation.mutate).toHaveBeenCalledWith(
      {
        accountId: 'account-id',
        toAccountId: null,
        categoryId: null,
        amount: 125,
        transactionType: 'Income',
        transactionDate: dateInput!.value,
        note: null,
      },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
    const mutationOptions = mutation.mutate.mock.calls[0]?.[1];
    await act(async () => {
      mutationOptions?.onSuccess?.();
    });
    expect(onClose).toHaveBeenCalledOnce();
    cleanup();
  });

  it('preselects the default category for expenses only', async () => {
    await renderSheet();
    const categorySelect = () => container.querySelectorAll('select')[1];

    expect(categorySelect().value).toBe('dining');
    act(() => getButton('收入').click());
    expect(categorySelect().value).toBe('');
    cleanup();
  });

  it('validates amount according to the API contract before submitting', async () => {
    await renderSheet();
    const amountInput = container.querySelector<HTMLInputElement>(
      'input[type="number"]',
    );
    expect(amountInput).not.toBeNull();
    setValue(amountInput!, '0');

    act(() => getButton('新增').click());

    expect(mutation.mutate).not.toHaveBeenCalled();
    expect(container.querySelector('[role="alert"]')?.textContent)
      .toContain('金額必須大於 0');
    cleanup();
  });

  it('disables the form while the create mutation is pending', async () => {
    mutation.isPending = true;
    await renderSheet();

    expect(getButton('儲存中…').disabled).toBe(true);
    expect(getButton('取消').disabled).toBe(true);
    expect(container.querySelector<HTMLButtonElement>(
      'button[aria-label="關閉"]',
    )?.disabled).toBe(true);
    cleanup();
  });

  it('shows the detail from network ApiErrors', async () => {
    mutation.error = new ApiError({
      type: 'network-error',
      title: 'Network Error',
      detail: '伺服器目前無法連線。',
    });
    await renderSheet();

    expect(container.querySelector('[role="alert"]')?.textContent)
      .toContain('伺服器目前無法連線。');
    cleanup();
  });
});
