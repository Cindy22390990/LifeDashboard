// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../../api/dashboardV4/apiError';
import type { TransactionListResponseDto } from '../../../../api/dashboard-v4/dto/transactionDto';
import { TransactionsPage } from './TransactionsPage';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const mocks = vi.hoisted(() => ({
  transactionsQuery: {
    data: undefined as
      | { pages: TransactionListResponseDto[]; pageParams: number[] }
      | undefined,
    error: undefined as ApiError | undefined,
    isLoading: true,
    isError: false,
    refetch: vi.fn(),
    queryFilters: [] as Array<{ year: number; month: number }>,
    hasNextPage: false,
    isFetchingNextPage: false,
    fetchNextPage: vi.fn(),
  },
  deleteMutation: {
    error: undefined as ApiError | undefined,
    isPending: false,
    mutate: vi.fn(),
    reset: vi.fn(),
  },
}));

vi.mock('../../../../hooks/dashboardV4/useAccountsReadQuery', () => ({
  useAccountsReadQuery: () => ({ data: { items: [] } }),
}));

vi.mock('../../../../hooks/dashboardV4/useTransactionsReadQuery', () => ({
  useTransactionsReadQuery: (filter: { year: number; month: number }) => {
    mocks.transactionsQuery.queryFilters.push({
      year: filter.year,
      month: filter.month,
    });
    return mocks.transactionsQuery;
  },
}));

vi.mock('../../../../hooks/dashboardV4/useDeleteTransactionMutation', () => ({
  useDeleteTransactionMutation: () => mocks.deleteMutation,
}));

describe('TransactionsPage read flow', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    mocks.transactionsQuery.data = undefined;
    mocks.transactionsQuery.error = undefined;
    mocks.transactionsQuery.isLoading = true;
    mocks.transactionsQuery.isError = false;
    mocks.transactionsQuery.refetch.mockReset();
    mocks.transactionsQuery.queryFilters = [];
    mocks.transactionsQuery.hasNextPage = false;
    mocks.transactionsQuery.isFetchingNextPage = false;
    mocks.transactionsQuery.fetchNextPage.mockReset();
    mocks.deleteMutation.error = undefined;
    mocks.deleteMutation.isPending = false;
    mocks.deleteMutation.mutate.mockReset();
    mocks.deleteMutation.reset.mockReset();
  });

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  async function renderPage() {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    await rerenderPage();
  }

  async function rerenderPage() {
    await act(async () => {
      root.render(<TransactionsPage />);
    });
  }

  function loadTransaction() {
    mocks.transactionsQuery.isLoading = false;
    mocks.transactionsQuery.data = {
      pages: [{
        totalIncome: 0,
        totalExpense: 350,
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
      }],
      pageParams: [1],
    };
  }

  function getDeleteButton() {
    return container.querySelector<HTMLButtonElement>(
      'button[aria-label="刪除交易：午餐"]',
    );
  }

  it('renders the loading state', async () => {
    await renderPage();

    expect(container.querySelector('[role="status"]')?.textContent)
      .toContain('載入中');
  });

  it('renders the API error detail and retry action', async () => {
    mocks.transactionsQuery.isLoading = false;
    mocks.transactionsQuery.isError = true;
    mocks.transactionsQuery.error = new ApiError({
      status: 500,
      type: 'server-error',
      title: 'Server Error',
      detail: '交易資料讀取失敗。',
    });
    await renderPage();

    expect(container.querySelector('[role="alert"]')?.textContent)
      .toContain('交易資料讀取失敗。');
    const retryButton = Array.from(container.querySelectorAll('button'))
      .find((button) => button.textContent?.trim() === '重試');
    expect(retryButton).not.toBeUndefined();
  });

  it('renders the empty state for an empty API response', async () => {
    mocks.transactionsQuery.isLoading = false;
    mocks.transactionsQuery.data = {
      pages: [{ totalIncome: 0, totalExpense: 0, items: [] }],
      pageParams: [1],
    };
    await renderPage();

    expect(container.textContent).toContain('沒有符合條件的交易');
  });

  it('renders transactions and summary data returned by the API', async () => {
    mocks.transactionsQuery.isLoading = false;
    mocks.transactionsQuery.hasNextPage = true;
    mocks.transactionsQuery.data = {
      pages: [{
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
      }],
      pageParams: [1],
    };
    await renderPage();

    expect(container.textContent).toContain('午餐');
    expect(container.textContent).toContain('餐飲');
    expect(container.textContent).toContain('現金');
    expect(container.textContent).toContain('本月收入');
    expect(container.textContent).toContain('載入更多');
  });

  it('selects a month and requests transactions for that month', async () => {
    await renderPage();
    const monthPicker = container.querySelector<HTMLInputElement>(
      'input[aria-label="選擇交易月份"]',
    );

    expect(monthPicker).not.toBeNull();
    const setValue = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )?.set;
    act(() => {
      setValue?.call(monthPicker, '2024-02');
      monthPicker!.dispatchEvent(new Event('input', { bubbles: true }));
      monthPicker!.dispatchEvent(new Event('change', { bubbles: true }));
    });

    expect(mocks.transactionsQuery.queryFilters.at(-1)).toEqual({
      year: 2024,
      month: 2,
    });
    expect(container.querySelector('.transactions-toolbar__month')?.textContent)
      .toContain('2024年2月');
  });

  it('opens and cancels the transaction delete confirmation', async () => {
    loadTransaction();
    await renderPage();

    act(() => getDeleteButton()?.click());

    expect(container.querySelector('[role="dialog"]')?.textContent)
      .toContain('確定要刪除「午餐」這筆交易嗎？');
    act(() => {
      Array.from(container.querySelectorAll('button'))
        .find((button) => button.textContent?.trim() === '取消')
        ?.click();
    });
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(mocks.deleteMutation.mutate).not.toHaveBeenCalled();
  });

  it('confirms deletion and closes after success', async () => {
    loadTransaction();
    await renderPage();

    act(() => getDeleteButton()?.click());
    act(() => {
      Array.from(container.querySelectorAll('button'))
        .find((button) => button.textContent?.trim() === '確認刪除')
        ?.click();
    });

    expect(mocks.deleteMutation.mutate).toHaveBeenCalledWith(
      'transaction-id',
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
    const options = mocks.deleteMutation.mutate.mock.calls[0]?.[1] as {
      onSuccess?: () => void;
    };
    act(() => options.onSuccess?.());
    expect(container.querySelector('[role="dialog"]')).toBeNull();
  });

  it('maps V4 ProblemDetails delete errors to Traditional Chinese and disables dialog actions while pending', async () => {
    loadTransaction();
    await renderPage();

    act(() => getDeleteButton()?.click());
    mocks.deleteMutation.error = new ApiError({
      status: 409,
      type: 'https://api.lifedashboard/errors/conflict',
      title: 'Conflict',
      detail: 'The operation conflicts with the current state of the resource.',
    });
    mocks.deleteMutation.isPending = true;
    await rerenderPage();

    expect(container.querySelector('[role="alert"]')?.textContent)
      .toBe('此交易目前無法刪除。');
    const buttons = Array.from(
      container.querySelectorAll<HTMLButtonElement>('[role="dialog"] button'),
    );
    expect(buttons).toHaveLength(2);
    expect(buttons.every((button) => button.disabled)).toBe(true);
  });

  it.each([
    [
      'insufficient-balance',
      new ApiError({
        status: 400,
        type: 'https://api.lifedashboard/errors/insufficient-balance',
        title: 'Insufficient Balance',
        detail: 'Account balance is insufficient for this expense.',
      }),
      '帳戶餘額不足，無法完成刪除。',
    ],
    [
      'concurrency-conflict',
      new ApiError({
        status: 409,
        type: 'https://api.lifedashboard/errors/concurrency-conflict',
        title: 'Data Conflict',
        detail: 'The account data changed before the transaction was completed.',
      }),
      '資料已被其他操作更新，請重新載入後再試。',
    ],
    [
      'not-found',
      new ApiError({
        status: 404,
        type: 'https://api.lifedashboard/errors/not-found',
        title: 'Not Found',
        detail: 'The requested resource was not found.',
      }),
      '找不到此筆交易，可能已被刪除。',
    ],
    [
      'network error',
      new ApiError({
        type: 'about:blank',
        title: 'Network Error',
        detail: 'The server could not be reached. Please try again.',
      }),
      'The server could not be reached. Please try again.',
    ],
    [
      'unexpected API error',
      new ApiError({
        status: 500,
        type: 'https://api.lifedashboard/errors/internal-server-error',
        title: 'Internal Server Error',
        detail: 'An unexpected server error occurred.',
      }),
      '無法刪除交易，請稍後再試。',
    ],
  ])(
    'displays mapped delete error message for %s',
    async (_label, error, expectedMessage) => {
      loadTransaction();
      await renderPage();

      act(() => getDeleteButton()?.click());
      mocks.deleteMutation.error = error;
      await rerenderPage();

      expect(container.querySelector('[role="alert"]')?.textContent)
        .toBe(expectedMessage);
    },
  );
});
