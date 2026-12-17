// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, it } from 'vitest';
import i18n, { i18nReady } from '../../../../../i18n';
import { AccountBalanceTrendCard } from './AccountBalanceTrendCard';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

describe('AccountBalanceTrendCard', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) act(() => root.unmount());
    container?.remove();
  });

  it('renders the line chart and data points', async () => {
    await i18nReady;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    await act(async () => {
      root.render(
        <I18nextProvider i18n={i18n}>
          <AccountBalanceTrendCard
            emptyMessage="暫無帳戶餘額資料"
            formatMoney={(value) => `NT$${value.toLocaleString('en')}`}
            trend={[{
              date: '2026-12-09',
              dateLabel: 'Dec 9',
              totalBalance: 1250,
              balanceLabel: 'NT$1,250',
            }]}
          />
        </I18nextProvider>,
      );
    });

    expect(container.textContent).toContain('帳戶餘額趨勢');
    expect(container.textContent).toContain('NT$1,250');
  });

  it('renders an empty state', async () => {
    await i18nReady;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    await act(async () => {
      root.render(
        <I18nextProvider i18n={i18n}>
          <AccountBalanceTrendCard
            emptyMessage="暫無帳戶餘額資料"
            formatMoney={(value) => String(value)}
            trend={[]}
          />
        </I18nextProvider>,
      );
    });

    expect(container.textContent).toContain('暫無帳戶餘額資料');
  });
});
