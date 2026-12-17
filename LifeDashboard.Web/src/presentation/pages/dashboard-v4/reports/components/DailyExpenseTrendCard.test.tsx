// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, it } from 'vitest';
import i18n, { i18nReady } from '../../../../../i18n';
import { DailyExpenseTrendCard } from './DailyExpenseTrendCard';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

describe('DailyExpenseTrendCard', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) act(() => root.unmount());
    container?.remove();
  });

  it('renders daily expense data', async () => {
    await i18nReady;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    await act(async () => {
      root.render(
        <I18nextProvider i18n={i18n}>
          <DailyExpenseTrendCard
            dailyExpenses={[{
              date: '2026-12-09',
              dateLabel: 'Dec 9',
              amountLabel: 'NT$300',
              barWidth: 100,
            }]}
            emptyMessage="本月沒有支出資料"
          />
        </I18nextProvider>,
      );
    });

    expect(container.textContent).toContain('每日支出趨勢');
    expect(container.textContent).toContain('300');
  });

  it('renders an empty state', async () => {
    await i18nReady;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    await act(async () => {
      root.render(
        <I18nextProvider i18n={i18n}>
          <DailyExpenseTrendCard
            dailyExpenses={[]}
            emptyMessage="本月沒有支出資料"
          />
        </I18nextProvider>,
      );
    });

    expect(container.textContent).toContain('本月沒有支出資料');
  });
});
