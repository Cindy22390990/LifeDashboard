// @vitest-environment jsdom
import { act, createElement } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type {
  AccountMutationResponseDto,
  CreateAccountRequestDto,
  UpdateAccountRequestDto,
} from '../../api/dashboard-v4/dto/accountMutationDto';
import { useCreateAccountMutation } from './useCreateAccountMutation';
import { useUpdateAccountMutation } from './useUpdateAccountMutation';

Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', {
  configurable: true,
  value: true,
});

describe('account icon mutation hooks', () => {
  let container: HTMLDivElement;
  let root: Root;

  afterEach(() => {
    if (root) {
      act(() => root.unmount());
      container.remove();
    }
    vi.restoreAllMocks();
  });

  it('passes IconKey through the create mutation', async () => {
    const request: CreateAccountRequestDto = {
      name: 'Daily account',
      type: 1,
      initialBalance: 100,
      allowNegativeBalance: false,
      iconKey: 'wallet',
    };
    const response: AccountMutationResponseDto = {
      id: 'account-id',
      name: request.name,
      type: request.type,
      currentBalance: request.initialBalance,
      isSystemAccount: false,
      allowNegativeBalance: request.allowNegativeBalance,
      iconKey: request.iconKey,
      isDisabled: false,
    };
    const createAccount = vi
      .spyOn(dashboardV4Client, 'createAccount')
      .mockResolvedValue(response);
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    let submit: (() => Promise<AccountMutationResponseDto>) | undefined;

    function Probe() {
      const mutation = useCreateAccountMutation();
      submit = () => mutation.mutateAsync(request);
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

    expect(createAccount).toHaveBeenCalledWith(request);
  });

  it('passes IconKey through the update mutation', async () => {
    const request: UpdateAccountRequestDto = {
      name: 'Savings account',
      type: 2,
      allowNegativeBalance: false,
      iconKey: 'piggy-bank',
    };
    const updateAccount = vi
      .spyOn(dashboardV4Client, 'updateAccount')
      .mockResolvedValue();
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    let submit: (() => Promise<void>) | undefined;

    function Probe() {
      const mutation = useUpdateAccountMutation();
      submit = () => mutation.mutateAsync({ id: 'account-id', request });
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

    expect(updateAccount).toHaveBeenCalledWith('account-id', request);
  });
});
