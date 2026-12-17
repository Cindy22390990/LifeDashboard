// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AccountDetailPage } from './AccountDetailPage';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const mocks = vi.hoisted(() => ({
  accountQuery: {
    data: {
      id: 'account-id',
      name: '日常帳戶',
      type: 1,
      balance: 1234,
      iconKey: 'bank',
      isDisabled: false,
    },
    isPending: false,
    isError: false,
    error: { detail: '' },
    refetch: vi.fn(),
  },
  transactionsQuery: {
    data: {
      pages: [{
        totalIncome: 1500,
        totalExpense: 350,
        items: [{
          id: 'transaction-id',
          note: '午餐',
          amount: 350,
          transactionType: 'Expense',
          transactionDate: '2026-12-08',
          accountId: 'account-id',
          accountName: '日常帳戶',
          categoryId: null,
          categoryName: '餐飲',
        }],
      }],
    },
    isFetching: false,
    isPending: false,
    isError: false,
    refetch: vi.fn(),
    hasNextPage: false,
    fetchNextPage: vi.fn(),
    isFetchingNextPage: false,
  },
  isAmountHidden: false,
}));

vi.mock('../../../../hooks/dashboardV4/useAccountDetailQuery', () => ({
  useAccountDetailQuery: () => mocks.accountQuery,
}));

vi.mock('../../../../hooks/dashboardV4/useTransactionsInfiniteQuery', () => ({
  useTransactionsInfiniteQuery: () => mocks.transactionsQuery,
}));

vi.mock('../../../stores/privacyDisplayStore', () => ({
  usePrivacyDisplayStore: (
    selector: (state: { isAmountHidden: boolean }) => boolean,
  ) => selector({ isAmountHidden: mocks.isAmountHidden }),
}));

describe('AccountDetailPage', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    mocks.accountQuery.data = {
      id: 'account-id',
      name: '日常帳戶',
      type: 1,
      balance: 1234,
      iconKey: 'bank',
      isDisabled: false,
    };
    mocks.accountQuery.isPending = false;
    mocks.accountQuery.isError = false;
    mocks.transactionsQuery.hasNextPage = false;
    mocks.transactionsQuery.fetchNextPage.mockClear();
    mocks.isAmountHidden = false;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });

  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  function renderPage() {
    act(() => {
      root.render(
        <MemoryRouter initialEntries={['/dashboard-v4/accounts/account-id']}>
          <Routes>
            <Route
              element={<AccountDetailPage />}
              path="/dashboard-v4/accounts/:accountId"
            />
          </Routes>
        </MemoryRouter>,
      );
    });
  }

  it('renders the account name, registry icon, and masked-aware balance', () => {
    renderPage();

    expect(container.querySelector('h1')?.textContent).toBe('日常帳戶');
    expect(container.querySelector('[role="img"][aria-label="銀行"]'))
      .not.toBeNull();
    expect(
      container.querySelector('.account-detail-page__balance strong')?.textContent,
    ).toContain('1,234');
  });

  it('renders income and expense totals from the transaction API', () => {
    renderPage();

    const summary = container.querySelector(
      '.account-detail-page__summary[aria-label="交易摘要"]',
    );
    expect(summary?.textContent).toContain('收入');
    expect(summary?.textContent).toContain('1,500');
    expect(summary?.textContent).toContain('支出');
    expect(summary?.textContent).toContain('350');
  });

  it('shows disabled status and retains transaction history', () => {
    mocks.accountQuery.data = {
      ...mocks.accountQuery.data,
      isDisabled: true,
    };
    renderPage();

    expect(container.textContent).toContain('已停用');
    expect(container.textContent).toContain('午餐');
  });

  it('uses the existing transaction pagination action', () => {
    mocks.transactionsQuery.hasNextPage = true;
    renderPage();

    const loadMore = container.querySelector(
      '.account-detail-page__load-more',
    ) as HTMLButtonElement;
    act(() => loadMore.click());

    expect(mocks.transactionsQuery.fetchNextPage).toHaveBeenCalledOnce();
  });

  it('masks account and summary amounts when privacy mode is enabled', () => {
    mocks.isAmountHidden = true;
    renderPage();

    const balance = container.querySelector(
      '.account-detail-page__balance strong',
    )?.textContent;
    const summary = container.querySelector(
      '.account-detail-page__summary',
    )?.textContent;
    expect(balance).not.toContain('1,234');
    expect(summary).not.toContain('1,500');
    expect(summary).not.toContain('350');
  });
});
