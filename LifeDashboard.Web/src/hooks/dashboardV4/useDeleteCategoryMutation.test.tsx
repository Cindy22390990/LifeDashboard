// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { ApiError } from '../../api/dashboardV4/apiError';
import { dashboardV4Keys } from '../../api/queryKeys';
import { useDeleteCategoryMutation } from './useDeleteCategoryMutation';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

const categoryId = 'category-id';

describe('useDeleteCategoryMutation', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  it('deletes the category and invalidates the categories query', async () => {
    const deleteCategory = vi
      .spyOn(dashboardV4Client, 'deleteCategory')
      .mockResolvedValue();
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    let submit: (() => Promise<void>) | undefined;

    function Probe() {
      const mutation = useDeleteCategoryMutation();
      submit = () => mutation.mutateAsync(categoryId);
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

    expect(deleteCategory).toHaveBeenCalledWith(categoryId);
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.categories.all(),
    });
  });

  it('propagates API errors from the V4 client', async () => {
    const apiError = new ApiError({
      status: 409,
      type: 'category-delete-conflict',
      title: 'Category cannot be deleted',
      detail: '此分類已被交易使用，無法刪除。',
    });
    vi.spyOn(dashboardV4Client, 'deleteCategory').mockRejectedValue(apiError);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    let submit: (() => Promise<void>) | undefined;

    function Probe() {
      const mutation = useDeleteCategoryMutation();
      submit = () => mutation.mutateAsync(categoryId);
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
