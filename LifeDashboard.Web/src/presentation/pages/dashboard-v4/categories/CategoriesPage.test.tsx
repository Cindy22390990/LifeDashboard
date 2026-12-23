// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../../../api/dashboardV4/apiError';
import type { V4CategoryReadViewModel } from '../../../../mappers/dashboardV4';
import { CategoriesPage } from './CategoriesPage';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const mocks = vi.hoisted(() => ({
  categories: [] as V4CategoryReadViewModel[],
  createMutation: {
    error: undefined as ApiError | undefined,
    isPending: false,
    mutate: vi.fn(),
    reset: vi.fn(),
  },
  updateMutation: {
    error: undefined as ApiError | undefined,
    isPending: false,
    mutate: vi.fn(),
    reset: vi.fn(),
  },
  setDefaultMutation: {
    error: undefined as ApiError | undefined,
    isPending: false,
    mutate: vi.fn(),
  },
  defaultCategoryId: null as string | null,
  deleteMutation: {
    error: undefined as ApiError | undefined,
    isPending: false,
    mutate: vi.fn(),
    reset: vi.fn(),
  },
}));

vi.mock('../../../../hooks/dashboardV4/useCategoriesReadQuery', () => ({
  useCategoriesReadQuery: () => ({
    data: mocks.categories,
    error: undefined,
    isError: false,
    isFetching: false,
    isPending: false,
    isSuccess: true,
    refetch: vi.fn(),
  }),
}));

vi.mock('../../../../hooks/dashboardV4/useCategoryLimits', () => ({
  useCategoryLimitsQuery: () => ({
    data: { items: [{ categoryId: 'category-id', limit: 8000 }] },
  }),
}));

vi.mock('../../../../hooks/dashboardV4/usePreferenceQuery', () => ({
  usePreferenceQuery: () => ({
    data: {
      defaultExpenseAccountId: null,
      defaultExpenseCategoryId: mocks.defaultCategoryId,
    },
    isSuccess: true,
  }),
}));

vi.mock('../../../../hooks/dashboardV4/useSetDefaultExpenseCategoryMutation', () => ({
  useSetDefaultExpenseCategoryMutation: () => mocks.setDefaultMutation,
}));

vi.mock('../../../../hooks/dashboardV4/useCreateCategoryMutation', () => ({
  useCreateCategoryMutation: () => mocks.createMutation,
}));

vi.mock('../../../../hooks/dashboardV4/useUpdateCategoryMutation', () => ({
  useUpdateCategoryMutation: () => mocks.updateMutation,
}));

vi.mock('../../../../hooks/dashboardV4/useDeleteCategoryMutation', () => ({
  useDeleteCategoryMutation: () => mocks.deleteMutation,
}));

describe('CategoriesPage category mutations', () => {
  let container: HTMLDivElement;
  let root: Root;
  let queryClient: QueryClient;

  beforeEach(() => {
    mocks.categories = [];
    mocks.defaultCategoryId = null;
    mocks.setDefaultMutation.mutate.mockReset();
    mocks.createMutation.error = undefined;
    mocks.createMutation.isPending = false;
    mocks.createMutation.mutate.mockReset();
    mocks.createMutation.reset.mockReset();
    mocks.updateMutation.error = undefined;
    mocks.updateMutation.isPending = false;
    mocks.updateMutation.mutate.mockReset();
    mocks.updateMutation.reset.mockReset();
    mocks.deleteMutation.error = undefined;
    mocks.deleteMutation.isPending = false;
    mocks.deleteMutation.mutate.mockReset();
    mocks.deleteMutation.reset.mockReset();
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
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
    await act(async () => {
      root.render(
        <MemoryRouter>
          <QueryClientProvider client={queryClient}>
            <CategoriesPage />
          </QueryClientProvider>
        </MemoryRouter>,
      );
    });
  }

  function setValue(element: HTMLInputElement | HTMLSelectElement, value: string) {
    const prototype = element instanceof HTMLInputElement
      ? HTMLInputElement.prototype
      : HTMLSelectElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(prototype, 'value')?.set;
    act(() => {
      setter?.call(element, value);
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
    });
  }

  function getButton(label: string): HTMLButtonElement {
    const button = Array.from(container.querySelectorAll('button'))
      .find((candidate) => candidate.textContent?.trim() === label);
    if (!button) {
      throw new Error(`Button not found: ${label}`);
    }
    return button;
  }

  it('shows usage counts and sorts by count without changing the default order', async () => {
    mocks.categories = [
      {
        id: 'dining-id',
        name: 'Dining',
        icon: '🍱',
        bucketType: 1,
        bucketTypeName: 'Living',
        supportsExpense: true,
        supportsIncome: false,
        usageCount: 2,
      },
      {
        id: 'books-id',
        name: 'Books',
        icon: '📚',
        bucketType: 1,
        bucketTypeName: 'Living',
        supportsExpense: true,
        supportsIncome: false,
        usageCount: 5,
      },
    ];
    await renderPage();

    const categoryNames = () => Array.from(
      container.querySelectorAll('.categories-page__name'),
      (element) => element.textContent?.trim(),
    );
    expect(categoryNames()).toEqual(['🍱Dining', '📚Books']);
    expect(container.textContent).toContain('本期使用次數：2 筆');
    expect(container.textContent).toContain('本期使用次數：5 筆');

    const sortSelect = container.querySelector<HTMLSelectElement>(
      'select[aria-label="分類排序"]',
    );
    expect(sortSelect).not.toBeNull();
    setValue(sortSelect!, 'usageCount');

    expect(categoryNames()).toEqual(['📚Books', '🍱Dining']);
  });

  it('submits create fields through the create mutation', async () => {
    await renderPage();

    act(() => getButton('新增分類').click());
    expect(container.querySelector('[role="dialog"]')?.textContent)
      .toContain('新增分類');

    const nameInput = container.querySelector<HTMLInputElement>(
      'input[placeholder="例如：餐飲、交通、薪資"]',
    );
    const selects = container.querySelectorAll<HTMLSelectElement>(
      '[role="dialog"] select',
    );
    expect(nameInput).not.toBeNull();
    expect(selects).toHaveLength(2);
    setValue(nameInput!, ' Books ');
    setValue(selects[1], '5');

    act(() => getButton('建立分類').click());

    expect(mocks.createMutation.mutate).toHaveBeenCalledWith(
      {
        name: 'Books',
        icon: '🍱',
        bucketType: 5,
        supportsExpense: true,
        supportsIncome: false,
      },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
  });

  it('keeps the existing edit path and dialog fields', async () => {
    mocks.categories = [{
      id: 'category-id',
      name: 'Dining',
      icon: '🍱',
      bucketType: 1,
      bucketTypeName: 'Living',
      supportsExpense: true,
      supportsIncome: false,
      usageCount: 0,
    }];
    await renderPage();

    act(() => getButton('編輯').click());
    expect(container.querySelector('[role="dialog"]')?.textContent)
      .toContain('編輯分類');
    const selects = container.querySelectorAll<HTMLSelectElement>(
      '[role="dialog"] select',
    );
    expect(selects).toHaveLength(2);
    setValue(selects[1], '2');

    const nameInput = container.querySelector<HTMLInputElement>(
      'input[placeholder="例如：餐飲、交通、薪資"]',
    );
    expect(nameInput).not.toBeNull();
    setValue(nameInput!, 'Dining updated');
    await act(async () => {
      getButton('儲存變更').click();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(mocks.updateMutation.mutate).toHaveBeenCalledWith(
      {
        id: 'category-id',
        request: {
          name: 'Dining updated',
          icon: '🍱',
          bucketType: 2,
          supportsExpense: true,
          supportsIncome: false,
        },
      },
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
    const mutationOptions = mocks.updateMutation.mutate.mock.calls[0]?.[1];
    await act(async () => {
      await mutationOptions?.onSuccess?.();
    });
    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(mocks.createMutation.mutate).not.toHaveBeenCalled();
  });

  it.each([
    [null, '設為預設', 'category-id'],
    ['category-id', '取消預設', null],
  ])('toggles the default expense category from %s', async (current, label, next) => {
    mocks.defaultCategoryId = current;
    mocks.categories = [{
      id: 'category-id',
      name: 'Dining',
      icon: '🍱',
      bucketType: 1,
      bucketTypeName: 'Living',
      supportsExpense: true,
      supportsIncome: false,
      usageCount: 0,
    }];
    await renderPage();

    expect(container.textContent?.includes('［預設支出分類］')).toBe(current !== null);
    expect(container.textContent).toContain('（額度 $8,000.00）');
    act(() => getButton(label).click());

    expect(mocks.setDefaultMutation.mutate).toHaveBeenCalledWith(next);
  });

  it('opens a delete confirmation dialog without using the native confirm', async () => {
    mocks.categories = [{
      id: 'category-id',
      name: 'Dining',
      icon: '🍱',
      bucketType: 1,
      bucketTypeName: 'Living',
      supportsExpense: true,
      supportsIncome: false,
      usageCount: 0,
    }];
    const nativeConfirm = vi.spyOn(window, 'confirm');
    await renderPage();

    act(() => getButton('刪除').click());

    const dialog = container.querySelector('[role="dialog"]');
    expect(dialog?.getAttribute('aria-modal')).toBe('true');
    expect(dialog?.textContent).toContain('確定要刪除「Dining」嗎？');
    expect(nativeConfirm).not.toHaveBeenCalled();
    expect(mocks.deleteMutation.mutate).not.toHaveBeenCalled();

    act(() => getButton('取消').click());
    expect(container.querySelector('[role="dialog"]')).toBeNull();
  });

  it('deletes only after confirmation and refreshes the displayed list on success', async () => {
    mocks.categories = [{
      id: 'category-id',
      name: 'Dining',
      icon: '🍱',
      bucketType: 1,
      bucketTypeName: 'Living',
      supportsExpense: true,
      supportsIncome: false,
      usageCount: 0,
    }];
    await renderPage();

    act(() => getButton('刪除').click());
    act(() => getButton('確認刪除').click());

    expect(mocks.deleteMutation.mutate).toHaveBeenCalledWith(
      'category-id',
      expect.objectContaining({ onSuccess: expect.any(Function) }),
    );
    expect(container.textContent).toContain('Dining');

    const mutationOptions = mocks.deleteMutation.mutate.mock.calls[0]?.[1];
    await act(async () => {
      mocks.categories = [];
      await mutationOptions?.onSuccess?.();
    });

    expect(container.querySelector('[role="dialog"]')).toBeNull();
    expect(container.textContent).not.toContain('Dining');
    expect(container.textContent).toContain('目前沒有分類。');
  });

  it('shows delete errors and disables confirmation while deleting', async () => {
    mocks.categories = [{
      id: 'category-id',
      name: 'Dining',
      icon: '🍱',
      bucketType: 1,
      bucketTypeName: 'Living',
      supportsExpense: true,
      supportsIncome: false,
      usageCount: 0,
    }];
    mocks.deleteMutation.error = new ApiError({
      status: 409,
      type: 'category-delete-conflict',
      title: 'Category cannot be deleted',
      detail: '此分類已被交易使用，無法刪除。',
    });
    mocks.deleteMutation.isPending = true;
    await renderPage();

    act(() => getButton('刪除').click());

    expect(container.querySelector('[role="alert"]')?.textContent)
      .toBe('此分類已被交易使用，無法刪除。');
    expect(container.querySelector('[role="status"]')?.textContent)
      .toBe('正在刪除分類…');
    expect(getButton('取消').disabled).toBe(true);
    expect(getButton('刪除中…').disabled).toBe(true);
  });
});
