// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { ApiError } from '../../api/dashboardV4/apiError';
import type { UpdateCategoryRequestDto } from '../../api/dashboard-v4/dto/categoryMutationDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { useUpdateCategoryMutation } from './useUpdateCategoryMutation';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const categoryId = 'category-id';
const request: UpdateCategoryRequestDto = {
  name: 'Books',
  icon: '📚',
  bucketType: 1,
  supportsExpense: true,
  supportsIncome: false,
};

describe('useUpdateCategoryMutation', () => {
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

  it('updates the category and invalidates the categories query', async () => {
    const updateCategory = vi
      .spyOn(dashboardV4Client, 'updateCategory')
      .mockResolvedValue();
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    let submit: (() => Promise<void>) | undefined;

    function Probe() {
      const mutation = useUpdateCategoryMutation();
      submit = () => mutation.mutateAsync({ id: categoryId, request });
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

    await act(async () => {
      await submit?.();
    });

    expect(updateCategory).toHaveBeenCalledWith(categoryId, request);
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.categories.all(),
    });
  });

  it('propagates API errors from the V4 client', async () => {
    const apiError = new ApiError({
      status: 400,
      type: 'validation',
      title: 'Validation Failed',
      detail: '分類名稱無效。',
    });
    vi.spyOn(dashboardV4Client, 'updateCategory').mockRejectedValue(apiError);
    queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    let submit: (() => Promise<void>) | undefined;

    function Probe() {
      const mutation = useUpdateCategoryMutation();
      submit = () => mutation.mutateAsync({ id: categoryId, request });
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
