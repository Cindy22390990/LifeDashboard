// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { ApiError } from '../../api/dashboardV4/apiError';
import type { CategoryReadItemDto } from '../../api/dashboard-v4/dto/categoriesReadDto';
import type { CreateCategoryRequestDto } from '../../api/dashboard-v4/dto/categoryMutationDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { useCreateCategoryMutation } from './useCreateCategoryMutation';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const request: CreateCategoryRequestDto = {
  name: 'Books',
  icon: '📚',
  bucketType: 1,
  supportsExpense: true,
  supportsIncome: false,
};

const createdCategory: CategoryReadItemDto = {
  id: 'category-id',
  ...request,
  createdAt: '2026-12-04T00:00:00Z',
};

describe('useCreateCategoryMutation', () => {
  let container: HTMLDivElement;
  let root: Root;
  let queryClient: QueryClient;

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  it('creates through the V4 client and invalidates the categories query', async () => {
    const createCategory = vi
      .spyOn(dashboardV4Client, 'createCategory')
      .mockResolvedValue(createdCategory);
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    let submit: (() => Promise<CategoryReadItemDto>) | undefined;

    function Probe() {
      const mutation = useCreateCategoryMutation();
      submit = () => mutation.mutateAsync(request);
      return null;
    }

    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <Probe />
        </QueryClientProvider>,
      );
    });

    let result: CategoryReadItemDto | undefined;
    await act(async () => {
      result = await submit?.();
    });

    expect(createCategory).toHaveBeenCalledWith(request);
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.categories.all(),
    });
    expect(result).toEqual(createdCategory);
  });

  it('propagates API errors from the V4 client', async () => {
    const apiError = new ApiError({
      status: 400,
      type: 'validation',
      title: 'Validation Failed',
      detail: '分類名稱無效。',
    });
    vi.spyOn(dashboardV4Client, 'createCategory').mockRejectedValue(apiError);
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    let submit: (() => Promise<CategoryReadItemDto>) | undefined;

    function Probe() {
      const mutation = useCreateCategoryMutation();
      submit = () => mutation.mutateAsync(request);
      return null;
    }

    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => {
      root.render(
        <QueryClientProvider client={queryClient}>
          <Probe />
        </QueryClientProvider>,
      );
    });

    let caughtError: unknown;
    await act(async () => {
      try {
        await submit?.();
      } catch (error) {
        caughtError = error;
      }
    });

    expect(caughtError).toBe(apiError);
  });
});
