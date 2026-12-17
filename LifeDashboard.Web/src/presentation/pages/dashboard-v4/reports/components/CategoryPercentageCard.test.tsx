// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { I18nextProvider } from 'react-i18next';
import { afterEach, describe, expect, it } from 'vitest';
import i18n, { i18nReady } from '../../../../../i18n';
import { CategoryPercentageCard } from './CategoryPercentageCard';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

describe('CategoryPercentageCard', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) act(() => root.unmount());
    container?.remove();
  });

  it('renders category percentage data', async () => {
    await i18nReady;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    await act(async () => {
      root.render(
        <I18nextProvider i18n={i18n}>
          <CategoryPercentageCard
            categories={[{
              id: 'food',
              categoryName: '餐飲',
              expenseLabel: 'NT$400',
              percentage: 50,
              percentageLabel: '50%',
            }]}
            emptyMessage="本月尚無分類支出資料"
            isEmpty={false}
          />
        </I18nextProvider>,
      );
    });

    expect(container.textContent).toContain('餐飲');
    expect(container.textContent).toContain('50%');
  });

  it('renders an empty state', async () => {
    await i18nReady;
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);

    await act(async () => {
      root.render(
        <I18nextProvider i18n={i18n}>
          <CategoryPercentageCard
            categories={[]}
            emptyMessage="本月尚無分類支出資料"
            isEmpty
          />
        </I18nextProvider>,
      );
    });

    expect(container.textContent).toContain('本月尚無分類支出資料');
  });
});
