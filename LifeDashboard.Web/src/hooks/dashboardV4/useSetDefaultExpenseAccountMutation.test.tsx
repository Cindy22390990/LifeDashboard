// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { dashboardV4Keys } from '../../api/queryKeys';
import { useSetDefaultExpenseAccountMutation } from './useSetDefaultExpenseAccountMutation';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

describe('useSetDefaultExpenseAccountMutation', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  it('sets the preference and invalidates accounts, home, dashboard, and preference queries', async () => {
    const setDefaultExpenseAccount = vi
      .spyOn(dashboardV4Client, 'setDefaultExpenseAccount')
      .mockResolvedValue({
        defaultExpenseAccountId: 'account-id',
        defaultExpenseCategoryId: null,
      });
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const invalidateQueries = vi.spyOn(queryClient, 'invalidateQueries');
    let submit: (() => Promise<unknown>) | undefined;

    function Probe() {
      const mutation = useSetDefaultExpenseAccountMutation();
      submit = () => mutation.mutateAsync('account-id');
      return null;
    }

    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
    await act(async () => {
      root.render(
        createElement(
          QueryClientProvider,
          { client: queryClient },
          createElement(Probe),
        ),
      );
    });
    await act(async () => {
      await submit?.();
    });

    expect(setDefaultExpenseAccount).toHaveBeenCalledWith({
      defaultExpenseAccountId: 'account-id',
    });
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.accounts.all(),
    });
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.home(),
    });
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.dashboard.summary(),
    });
    expect(invalidateQueries).toHaveBeenCalledWith({
      queryKey: dashboardV4Keys.preferences.all(),
    });
  });
});
