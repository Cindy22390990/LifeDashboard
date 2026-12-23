// @vitest-environment jsdom
import { act, createElement, useEffect } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { PreferenceDto } from '../../api/dashboard-v4/dto/preferenceDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { usePreferenceQuery } from './usePreferenceQuery';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

describe('usePreferenceQuery', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  it('loads the preference from the client with the V4 preference key', async () => {
    const preference: PreferenceDto = {
      defaultExpenseAccountId: 'account-id',
      defaultExpenseCategoryId: null,
    };
    const getPreference = vi
      .spyOn(dashboardV4Client, 'getPreference')
      .mockResolvedValue(preference);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    let result: PreferenceDto | undefined;

    function Probe() {
      const query = usePreferenceQuery();
      useEffect(() => {
        result = query.data;
      }, [query.data]);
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
      await new Promise((resolve) => setTimeout(resolve, 0));
    });

    expect(getPreference).toHaveBeenCalledOnce();
    expect(result).toEqual(preference);
    expect(queryClient.getQueryData(dashboardV4Keys.preferences.all()))
      .toEqual(preference);
  });
});
