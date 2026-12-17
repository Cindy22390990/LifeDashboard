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
  remainingLivingBudget: 'NT$600',
  dailySafeLimit: 'NT$100',
  todaySpent: 'NT$50',
  todayRemaining: 'NT$50',
  remainingDays: 6,
  usagePercentage: 40,
  usagePercentageAriaValue: 40,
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
    expect(page.textContent).toContain('NT$600');
    expect(page.querySelector('[aria-valuenow="40"]')).not.toBeNull();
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
