// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AccountType } from '../../../../domain/Account';
import type { V4AccountReadItemViewModel } from '../../../../mappers/dashboardV4';
import { AccountFormModal } from './AccountFormModal';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const mocks = vi.hoisted(() => ({
  accountDetails: {
    data: undefined as
      | { allowNegativeBalance: boolean; iconKey?: string | null }
      | undefined,
    isError: false,
    isPending: false,
  },
}));

vi.mock('../../../../hooks/dashboardV4/useAccountEditDetailsQuery', () => ({
  useAccountEditDetailsQuery: () => mocks.accountDetails,
}));

vi.mock('../../../stores/privacyDisplayStore', () => ({
  usePrivacyDisplayStore: (
    selector: (state: { isAmountHidden: boolean }) => boolean,
  ) => selector({ isAmountHidden: false }),
}));

describe('AccountFormModal account icons', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    mocks.accountDetails.data = undefined;
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  function renderModal(
    defaultAccountType: AccountType = AccountType.Cashflow,
  ) {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    const onCreate = vi.fn().mockResolvedValue(undefined);

    act(() => {
      root.render(
        <AccountFormModal
          defaultAccountType={defaultAccountType}
          error={null}
          isSubmitting={false}
          mode="create"
          onClose={vi.fn()}
          onCreate={onCreate}
        />,
      );
    });

    return { onCreate, container };
  }

  function setInputValue(input: HTMLInputElement, value: string) {
    const setter = Object.getOwnPropertyDescriptor(
      HTMLInputElement.prototype,
      'value',
    )?.set;
    act(() => {
      setter?.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  it.each([
    [AccountType.Cashflow, 'wallet'],
    [AccountType.Saving, 'piggy-bank'],
    [AccountType.Invest, 'investment'],
  ] as const)('uses the %s fallback icon by account type', (type, key) => {
    const { container: page } = renderModal(type);

    expect(
      page.querySelector<HTMLInputElement>(
        `input[name="account-icon"][value="${key}"]`,
      )?.checked,
    ).toBe(true);
  });

  it('sends the selected icon key when creating an account', async () => {
    const { container: page, onCreate } = renderModal();
    expect(page.textContent).not.toContain('目前餘額');
    const nameInput = page.querySelector<HTMLInputElement>(
      '.account-form-modal__form input[required]',
    );
    const iconRadio = page.querySelector<HTMLInputElement>(
      'input[name="account-icon"][value="bank"]',
    );
    const form = page.querySelector('form');

    if (!nameInput || !iconRadio || !form) {
      throw new Error('Account form controls were not rendered.');
    }

    setInputValue(nameInput, 'Daily account');
    act(() => iconRadio.click());
    await act(async () => {
      form.dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true }),
      );
    });

    expect(onCreate).toHaveBeenCalledWith({
      name: 'Daily account',
      type: AccountType.Cashflow,
      initialBalance: 0,
      allowNegativeBalance: false,
      iconKey: 'bank',
    });
  });

  it('shows the current balance read-only and excludes it from the update payload', async () => {
    mocks.accountDetails.data = {
      allowNegativeBalance: false,
      iconKey: 'wallet',
    };
    const account: V4AccountReadItemViewModel = {
      id: 'account-id',
      name: 'Daily account',
      accountType: 'cashflow',
      balance: 100,
      isDisabled: false,
      iconKey: 'wallet',
    };
    const onUpdate = vi.fn().mockResolvedValue(undefined);
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    act(() => {
      root.render(
        <AccountFormModal
          account={account}
          error={null}
          isSubmitting={false}
          mode="edit"
          onClose={vi.fn()}
          onUpdate={onUpdate}
        />,
      );
    });

    const walletRadio = container.querySelector<HTMLInputElement>(
      'input[name="account-icon"][value="wallet"]',
    );
    const cardRadio = container.querySelector<HTMLInputElement>(
      'input[name="account-icon"][value="card"]',
    );
    const form = container.querySelector('form');
    if (!walletRadio || !cardRadio || !form) {
      throw new Error('Edit account icon controls were not rendered.');
    }

    expect(container.textContent).toContain('目前餘額');
    expect(
      container.querySelector(
        '.account-form-modal__read-only-field strong',
      )?.textContent,
    ).toContain('100');
    expect(walletRadio.checked).toBe(true);
    act(() => cardRadio.click());
    await act(async () => {
      form.dispatchEvent(
        new Event('submit', { bubbles: true, cancelable: true }),
      );
    });

    expect(onUpdate).toHaveBeenCalledWith({
      name: 'Daily account',
      type: AccountType.Cashflow,
      allowNegativeBalance: false,
      iconKey: 'card',
    });
  });
});
