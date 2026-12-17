// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { V4AccountReadItemViewModel } from '../../../../mappers/dashboardV4';
import { AccountItem } from './AccountItem';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

vi.mock('../../../stores/privacyDisplayStore', () => ({
  usePrivacyDisplayStore: (selector: (state: { isAmountHidden: boolean }) => unknown) =>
    selector({ isAmountHidden: false }),
}));

describe('AccountItem icon', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  function renderItem(account: V4AccountReadItemViewModel) {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    act(() => {
      root.render(
        <AccountItem
          account={account}
          isDefaultExpenseAccount={false}
          isSettingDefaultExpenseAccount={false}
          onDeactivate={vi.fn()}
          onEdit={vi.fn()}
          onViewDetails={vi.fn()}
        />,
      );
    });

    return container;
  }

  it('renders the selected icon from the registry', () => {
    const page = renderItem({
      id: 'account-id',
      name: 'Daily account',
      accountType: 'cashflow',
      balance: 100,
      isDisabled: false,
      iconKey: 'bank',
    });

    expect(page.querySelector('.account-item__icon')?.textContent).toBe('🏦');
  });

  it('falls back to the account-type icon when no key is stored', () => {
    const page = renderItem({
      id: 'account-id',
      name: 'Savings account',
      accountType: 'saving',
      balance: 100,
      isDisabled: false,
    });

    expect(page.querySelector('.account-item__icon')?.textContent).toBe('🐷');
  });
});
