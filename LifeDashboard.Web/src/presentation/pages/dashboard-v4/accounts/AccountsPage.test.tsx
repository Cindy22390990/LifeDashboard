// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../../api/dashboardV4/apiError';
import { AccountsPage } from './AccountsPage';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const mocks = vi.hoisted(() => ({
  accountsReadQueryArgs: [] as boolean[],
  accountsQuery: {
    data: {
      totalAssets: 1200,
      items: [{
        id: 'account-id',
        name: '日常帳戶',
        accountType: 'cashflow' as const,
        balance: 1200,
        isDisabled: false,
      }, {
        id: 'other-cashflow-id',
        name: '另一個生活帳戶',
        accountType: 'cashflow' as const,
        balance: 500,
        isDisabled: false,
      }, {
        id: 'disabled-account-id',
        name: '停用帳戶',
        accountType: 'saving' as const,
        balance: 300,
        isDisabled: true,
      }, {
        id: 'disabled-cashflow-id',
        name: '停用生活帳戶',
        accountType: 'cashflow' as const,
        balance: 200,
        isDisabled: true,
      }],
    },
    error: undefined as ApiError | undefined,
    isPending: false,
    isError: false,
    isFetching: false,
    refetch: vi.fn(),
  },
  createMutation: {
    error: undefined as ApiError | undefined,
    isPending: false,
    mutateAsync: vi.fn(),
    reset: vi.fn(),
  },
  updateMutation: {
    error: undefined as ApiError | undefined,
    isPending: false,
    mutateAsync: vi.fn(),
    reset: vi.fn(),
  },
  deleteMutation: {
    error: undefined as ApiError | undefined,
    isPending: false,
    mutate: vi.fn(),
    reset: vi.fn(),
  },
  restoreMutation: {
    error: undefined as ApiError | undefined,
    isPending: false,
    mutate: vi.fn(),
  },
  preferenceQuery: {
    data: { defaultExpenseAccountId: 'account-id' as string | null },
    error: undefined as ApiError | undefined,
    isError: false,
    isFetching: false,
    isSuccess: true,
    refetch: vi.fn(),
  },
  setDefaultMutation: {
    error: undefined as ApiError | undefined,
    isPending: false,
    mutate: vi.fn(),
  },
}));

vi.mock('../../../../hooks/dashboardV4/useAccountsReadQuery', () => ({
  useAccountsReadQuery: (includeDisabled: boolean) => {
    mocks.accountsReadQueryArgs.push(includeDisabled);
    return mocks.accountsQuery;
  },
}));

vi.mock('../../../../hooks/dashboardV4/useCreateAccountMutation', () => ({
  useCreateAccountMutation: () => mocks.createMutation,
}));

vi.mock('../../../../hooks/dashboardV4/useUpdateAccountMutation', () => ({
  useUpdateAccountMutation: () => mocks.updateMutation,
}));

vi.mock('../../../../hooks/dashboardV4/useDeleteAccountMutation', () => ({
  useDeleteAccountMutation: () => mocks.deleteMutation,
}));

vi.mock('../../../../hooks/dashboardV4/useRestoreAccountMutation', () => ({
  useRestoreAccountMutation: () => mocks.restoreMutation,
}));

vi.mock('../../../../hooks/dashboardV4/usePreferenceQuery', () => ({
  usePreferenceQuery: () => mocks.preferenceQuery,
}));

vi.mock('../../../../hooks/dashboardV4/useSetDefaultExpenseAccountMutation', () => ({
  useSetDefaultExpenseAccountMutation: () => mocks.setDefaultMutation,
}));

describe('AccountsPage deactivation', () => {
  let container: HTMLDivElement;
  let root: Root;

  beforeEach(() => {
    mocks.accountsReadQueryArgs.length = 0;
    mocks.accountsQuery.error = undefined;
    mocks.accountsQuery.isPending = false;
    mocks.accountsQuery.isError = false;
    mocks.accountsQuery.isFetching = false;
    mocks.accountsQuery.refetch.mockReset();
    mocks.createMutation.error = undefined;
    mocks.createMutation.isPending = false;
    mocks.createMutation.mutateAsync.mockReset();
    mocks.createMutation.reset.mockReset();
    mocks.updateMutation.error = undefined;
    mocks.updateMutation.isPending = false;
    mocks.updateMutation.mutateAsync.mockReset();
    mocks.updateMutation.reset.mockReset();
    mocks.deleteMutation.error = undefined;
    mocks.deleteMutation.isPending = false;
    mocks.deleteMutation.mutate.mockReset();
    mocks.deleteMutation.reset.mockReset();
    mocks.restoreMutation.error = undefined;
    mocks.restoreMutation.isPending = false;
    mocks.restoreMutation.mutate.mockReset();
    mocks.preferenceQuery.data = { defaultExpenseAccountId: 'account-id' };
    mocks.preferenceQuery.error = undefined;
    mocks.preferenceQuery.isError = false;
    mocks.preferenceQuery.isFetching = false;
    mocks.preferenceQuery.isSuccess = true;
    mocks.preferenceQuery.refetch.mockReset();
    mocks.setDefaultMutation.error = undefined;
    mocks.setDefaultMutation.isPending = false;
    mocks.setDefaultMutation.mutate.mockReset();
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
      root.render(
        createElement(
          MemoryRouter,
          null,
          createElement(AccountsPage),
        ),
      );
    });
  }

  function getDeactivateButton() {
    return container.querySelector<HTMLButtonElement>(
      'button[aria-label="停用日常帳戶"]',
    );
  }

  function getDisabledAccountsToggle() {
    return container.querySelector<HTMLInputElement>(
      '.accounts-page__disabled-toggle input',
    );
  }

  function findDialogButton(label: string) {
    return Array.from(
      container.querySelectorAll<HTMLButtonElement>('[role="dialog"] button'),
    ).find((button) => button.textContent?.trim() === label);
  }

  it('opens a confirmation dialog with account name and restore notice', async () => {
    await renderPage();

    act(() => getDeactivateButton()?.click());

    const dialog = container.querySelector('[role="dialog"]');
    expect(dialog?.textContent).toContain('停用「日常帳戶」');
    expect(dialog?.textContent).toContain('可隨時重新啟用');
  });

  it('renders disabled account details and starts restoration', async () => {
    await renderPage();

    expect(getDisabledAccountsToggle()?.checked).toBe(true);
    expect(mocks.accountsReadQueryArgs).toEqual([true]);
    const disabledSection = container.querySelector('.accounts-disabled');
    expect(disabledSection?.textContent).toContain('停用帳戶');
    expect(disabledSection?.textContent)
      .toContain('停用後不可新增交易，但歷史交易仍會保留。');
    expect(disabledSection?.textContent).toContain('儲蓄帳戶');
    expect(disabledSection?.textContent).toContain('已停用');

    act(() => {
      container
        .querySelector<HTMLButtonElement>(
          'button[aria-label="重新啟用停用帳戶"]',
        )
        ?.click();
    });

    expect(mocks.restoreMutation.mutate).toHaveBeenCalledWith(
      'disabled-account-id',
    );
    expect(disabledSection?.textContent).not.toContain('設為預設');
  });

  it('hides disabled accounts and queries without them when unchecked', async () => {
    await renderPage();

    act(() => getDisabledAccountsToggle()?.click());

    expect(getDisabledAccountsToggle()?.checked).toBe(false);
    expect(container.querySelector('.accounts-disabled')).toBeNull();
    expect(mocks.accountsReadQueryArgs).toEqual([true, false]);
  });

  it('shows disabled accounts again when checked', async () => {
    await renderPage();

    act(() => getDisabledAccountsToggle()?.click());
    act(() => getDisabledAccountsToggle()?.click());

    expect(getDisabledAccountsToggle()?.checked).toBe(true);
    expect(container.querySelector('.accounts-disabled')).not.toBeNull();
    expect(mocks.accountsReadQueryArgs).toEqual([true, false, true]);
  });

  it('shows the current default and allows setting another active Cashflow account', async () => {
    await renderPage();

    expect(container.textContent).toContain('目前預設支出帳戶');
    const setDefaultButton = Array.from(
      container.querySelectorAll<HTMLButtonElement>('button'),
    ).find((button) => button.textContent?.trim() === '設為預設');
    expect(setDefaultButton).toBeDefined();

    act(() => setDefaultButton?.click());

    expect(mocks.setDefaultMutation.mutate).toHaveBeenCalledWith(
      'other-cashflow-id',
    );
  });

  it('does not show default actions when the preference query fails', async () => {
    mocks.preferenceQuery.isError = true;
    mocks.preferenceQuery.isSuccess = false;
    mocks.preferenceQuery.error = new ApiError({
      status: 500,
      type: 'server-error',
      title: 'Server Error',
      detail: '無法載入預設帳戶設定。',
    });
    await renderPage();

    expect(container.querySelector('[role="alert"]')?.textContent)
      .toContain('無法載入預設帳戶設定。');
    expect(container.textContent).not.toContain('設為預設');
  });

  it('displays the restore API error', async () => {
    mocks.restoreMutation.error = new ApiError({
      status: 409,
      type: 'conflict',
      title: 'Conflict',
      detail: '帳戶資料已由其他操作更新。',
    });
    await renderPage();

    expect(container.querySelector('[role="alert"]')?.textContent)
      .toBe('帳戶資料已由其他操作更新。');
  });

  it('cancels without calling the delete mutation', async () => {
    await renderPage();
    act(() => getDeactivateButton()?.click());
    act(() => findDialogButton('取消')?.click());

    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(mocks.deleteMutation.mutate).not.toHaveBeenCalled();
  });

  it('calls the mutation and closes after success', async () => {
    await renderPage();
    act(() => getDeactivateButton()?.click());
    act(() => findDialogButton('確認停用')?.click());

    expect(mocks.deleteMutation.mutate).toHaveBeenCalledWith(
      'account-id',
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
    const options = mocks.deleteMutation.mutate.mock.calls[0]?.[1] as {
      onSuccess?: () => void;
    };
    act(() => options.onSuccess?.());

    expect(container.querySelector('[role="dialog"]')).toBeNull();
  });

  it('shows the API error detail and disables both actions while pending', async () => {
    await renderPage();
    act(() => getDeactivateButton()?.click());
    mocks.deleteMutation.error = new ApiError({
      status: 409,
      type: 'conflict',
      title: 'Conflict',
      detail: '帳戶資料已由其他操作更新，請重新載入後再試。',
    });
    mocks.deleteMutation.isPending = true;
    await rerenderPage();

    expect(container.querySelector('[role="alert"]')?.textContent)
      .toBe('帳戶資料已由其他操作更新，請重新載入後再試。');
    expect(findDialogButton('取消')?.disabled).toBe(true);
    expect(findDialogButton('停用中…')?.disabled).toBe(true);
  });
});
