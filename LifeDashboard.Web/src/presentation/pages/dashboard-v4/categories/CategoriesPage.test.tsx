// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ApiError } from '../../../../api/dashboardV4/apiError';
import type { V4CategoryReadViewModel } from '../../../../mappers/dashboardV4';
import { CategoryService } from '../../../../infrastructure/api/CategoryService';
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

vi.mock('../../../../hooks/dashboardV4/useCreateCategoryMutation', () => ({
  useCreateCategoryMutation: () => mocks.createMutation,
}));

describe('CategoriesPage category creation', () => {
  let container: HTMLDivElement;
  let root: Root;
  let queryClient: QueryClient;

  beforeEach(() => {
    mocks.categories = [];
    mocks.createMutation.error = undefined;
    mocks.createMutation.isPending = false;
    mocks.createMutation.mutate.mockReset();
    mocks.createMutation.reset.mockReset();
    vi.spyOn(CategoryService, 'update').mockResolvedValue();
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
    }];
    await renderPage();

    act(() => getButton('編輯').click());
    expect(container.querySelector('[role="dialog"]')?.textContent)
      .toContain('編輯分類');
    expect(container.querySelectorAll('[role="dialog"] select')).toHaveLength(1);

    const nameInput = container.querySelector<HTMLInputElement>(
      'input[placeholder="例如：餐飲、交通、薪資"]',
    );
    expect(nameInput).not.toBeNull();
    setValue(nameInput!, 'Dining updated');
    await act(async () => {
      getButton('儲存變更').click();
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(CategoryService.update).toHaveBeenCalledWith('category-id', {
      name: 'Dining updated',
      icon: '🍱',
      bucketType: 1,
      supportsExpense: true,
      supportsIncome: false,
    });
    expect(mocks.createMutation.mutate).not.toHaveBeenCalled();
  });
});
