// @vitest-environment jsdom
import { act, type ComponentProps } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { DashboardBudgetPreviewData } from '../components/DashboardBudgetPreview';
import { DashboardBudgetPreview } from '../components/DashboardBudgetPreview';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const previewData: DashboardBudgetPreviewData = {
  periodLabel: '2026-12-05 ~ 2027-01-04',
  recordedIncome: 'NT$1,200',
  fixedCommitmentTotal: 'NT$200',
  periodLivingExpense: 'NT$300',
  todaySpent: 'NT$50',
  uncategorizedExpenseCount: 1,
  goalPurchaseExpenseTotal: 'NT$75',
};

describe('DashboardBudgetPreview', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) act(() => root.unmount());
    container?.remove();
  });

  function render(props: ComponentProps<typeof DashboardBudgetPreview>) {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    act(() => {
      root.render(
        <MemoryRouter>
          <DashboardBudgetPreview {...props} />
        </MemoryRouter>,
      );
    });
    return container;
  }

  it('renders the prepared budget data', () => {
    const page = render({
      data: previewData,
      loading: false,
      error: false,
      empty: false,
    });

    expect(page.textContent).toContain('預算預覽');
    expect(page.textContent).toContain('NT$1,200');
    expect(page.textContent).toContain('生活類已記錄支出');
    expect(page.textContent).toContain('不能代表可支配餘額');
    expect(page.textContent).toContain('固定支出是本期有效記錄的承諾金額，不代表已付款');
    expect(page.textContent).toContain('未分類與 Goal Purchase 支出另列');
    expect(page.querySelector('[role="progressbar"]')).toBeNull();
  });

  it('renders loading state', () => {
    const page = render({
      loading: true,
      error: false,
      empty: false,
    });

    expect(page.querySelector('[role="status"]')?.textContent).toBe('載入中');
  });

  it('renders the error and invokes retry', () => {
    const onRetry = vi.fn();
    const page = render({
      loading: false,
      error: true,
      errorMessage: '請稍後重試。',
      empty: false,
      onRetry,
    });

    expect(page.querySelector('[role="alert"]')?.textContent)
      .toContain('無法載入預算：請稍後重試。');
    act(() => {
      page.querySelector('button')?.click();
    });
    expect(onRetry).toHaveBeenCalledOnce();
  });

  it('renders the empty state', () => {
    const page = render({
      loading: false,
      error: false,
      empty: true,
    });

    expect(page.querySelector('[role="status"]')?.textContent)
      .toBe('尚無可用預算資料');
  });
});
