// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { AccountMutationResponseDto } from '../../api/dashboard-v4/dto/accountMutationDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { useAccountDetailQuery, type AccountDetailQueryData } from './useAccountDetailQuery';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

describe('useAccountDetailQuery', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  async function renderAndRead(
    response: AccountMutationResponseDto,
  ): Promise<AccountDetailQueryData | undefined> {
    vi.spyOn(dashboardV4Client, 'getAccountDetails').mockResolvedValue(response);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    let data: AccountDetailQueryData | undefined;

    function Probe() {
      const query = useAccountDetailQuery(response.id);
      data = query.data;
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

    await vi.waitFor(() => {
      expect(data).toBeDefined();
    });

    expect(dashboardV4Client.getAccountDetails).toHaveBeenCalledWith(response.id);
    expect(queryClient.getQueryCache().getAll()[0]?.queryKey)
      .toEqual(dashboardV4Keys.accounts.detail(response.id));
    return data;
  }

  it('loads active account details from the V4 endpoint', async () => {
    const response: AccountMutationResponseDto = {
      id: 'active-account',
      name: 'Daily',
      type: 1,
      currentBalance: 1200,
      isSystemAccount: false,
      allowNegativeBalance: false,
      iconKey: 'bank',
      isDisabled: false,
    };

    await expect(renderAndRead(response)).resolves.toEqual({
      id: response.id,
      name: response.name,
      type: response.type,
      balance: response.currentBalance,
      iconKey: response.iconKey,
      isDisabled: false,
    });
  });

  it('loads disabled account details from the V4 endpoint', async () => {
    const response: AccountMutationResponseDto = {
      id: 'disabled-account',
      name: 'Archived',
      type: 2,
      currentBalance: 500,
      isSystemAccount: false,
      allowNegativeBalance: false,
      iconKey: null,
      isDisabled: true,
    };

    await expect(renderAndRead(response)).resolves.toMatchObject({
      id: response.id,
      name: response.name,
      type: response.type,
      balance: response.currentBalance,
      isDisabled: true,
    });
  });
});
