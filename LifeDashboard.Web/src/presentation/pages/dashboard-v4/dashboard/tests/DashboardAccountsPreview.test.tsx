// @vitest-environment jsdom
import { act, type ComponentProps } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it } from 'vitest';
import { DashboardAccountsPreview } from '../components/DashboardAccountsPreview';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const accounts = [
  {
    id: 'account-1',
    name: 'Daily Account',
    accountTypeLabel: '現金流',
    balanceDisplay: 'NT$1,000',
  },
  {
    id: 'account-2',
    name: 'Savings Account',
    accountTypeLabel: '儲蓄',
    balanceDisplay: 'NT$5,000',
  },
];

describe('DashboardAccountsPreview', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) act(() => root.unmount());
    container?.remove();
  });

  function render(props: ComponentProps<typeof DashboardAccountsPreview>) {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root.render(
        <MemoryRouter>
          <DashboardAccountsPreview {...props} />
        </MemoryRouter>,
      );
    });
    return container;
  }

  it('renders the prepared account list', () => {
    const preview = render({
      accounts,
      loading: false,
      error: false,
      empty: false,
      errorMessage: '無法載入帳戶資料。',
    });

    expect(preview.textContent).toContain('Daily Account');
    expect(preview.textContent).toContain('Savings Account');
    expect(preview.textContent).toContain('NT$1,000');
  });

  it('renders the loading state', () => {
    const preview = render({
      accounts: [],
      loading: true,
      error: false,
      empty: false,
      errorMessage: '無法載入帳戶資料。',
    });

    expect(preview.querySelector('[role="status"]')?.textContent)
      .toBe('正在載入帳戶…');
  });

  it('renders the supplied error message without retry controls', () => {
    const preview = render({
      accounts: [],
      loading: false,
      error: true,
      empty: false,
      errorMessage: '服務暫時無法使用。',
    });

    expect(preview.querySelector('[role="alert"]')?.textContent)
      .toBe('服務暫時無法使用。');
    expect(preview.querySelector('button')).toBeNull();
  });

  it('renders the empty state when requested by the page', () => {
    const preview = render({
      accounts: [],
      loading: false,
      error: false,
      empty: true,
      errorMessage: '無法載入帳戶資料。',
    });

    expect(preview.querySelector('[role="status"]')?.textContent)
      .toBe('尚未建立帳戶。');
  });

  it('renders the privacy-masked balance prepared by the page', () => {
    const preview = render({
      accounts: [{
        ...accounts[0],
        balanceDisplay: '••••••',
      }],
      loading: false,
      error: false,
      empty: false,
      errorMessage: '無法載入帳戶資料。',
    });

    expect(preview.textContent).toContain('••••••');
    expect(preview.textContent).not.toContain('NT$1,000');
  });
});
