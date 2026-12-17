import { afterEach, describe, expect, it, vi } from 'vitest';
import http from '../../infrastructure/api/http';
import type {
  CreateAccountRequestDto,
  UpdateAccountRequestDto,
} from '../dashboard-v4/dto/accountMutationDto';
import type { SetDefaultExpenseAccountRequestDto } from '../dashboard-v4/dto/preferenceDto';
import { dashboardV4Client } from './dashboardV4Client';

vi.mock('../../infrastructure/api/http', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
  },
}));

const accountId = 'c9c7786f-506e-4e16-9e90-415fd2755cc7';

describe('dashboardV4Client account methods', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('gets accounts with disabled accounts when requested', async () => {
    await dashboardV4Client.getAccounts(true);

    expect(http.get).toHaveBeenCalledWith('/accounts', {
      params: { includeDisabled: true },
    });
  });

  describe('dashboardV4Client preference methods', () => {
    afterEach(() => {
      vi.clearAllMocks();
    });

    it('gets the current V4 preference', async () => {
      await dashboardV4Client.getPreference();

      expect(http.get).toHaveBeenCalledWith('/preferences');
    });

    it('sets the default Expense account with the expected request body', async () => {
      const request: SetDefaultExpenseAccountRequestDto = {
        defaultExpenseAccountId: accountId,
      };

      await dashboardV4Client.setDefaultExpenseAccount(request);

      expect(http.put).toHaveBeenCalledWith(
        '/preferences/default-expense-account',
        request,
      );
    });
  });

  it('gets account edit details from the V4 endpoint', async () => {
    await dashboardV4Client.getAccountDetails(accountId);

    expect(http.get).toHaveBeenCalledWith(`/accounts/${accountId}`);
  });

  it('gets a report range with the selected type and date', async () => {
    await dashboardV4Client.getReportRange('Week', '2026-12-09');

    expect(http.get).toHaveBeenCalledWith('/reports/range', {
      params: { type: 'Week', date: '2026-12-09' },
    });
  });

  it('creates an account through the V4 endpoint with the request payload', async () => {
    const request: CreateAccountRequestDto = {
      name: 'Daily account',
      type: 1,
      initialBalance: 1200,
      allowNegativeBalance: false,
      iconKey: 'wallet',
    };

    await dashboardV4Client.createAccount(request);

    expect(http.post).toHaveBeenCalledWith('/accounts', request);
  });

  it('updates an account through the V4 endpoint with the request payload', async () => {
    const request: UpdateAccountRequestDto = {
      name: 'Updated account',
      type: 2,
      allowNegativeBalance: true,
      iconKey: 'bank',
    };

    await dashboardV4Client.updateAccount(accountId, request);

    expect(http.put).toHaveBeenCalledWith(`/accounts/${accountId}`, request);
  });

  it('deletes an account through the V4 endpoint', async () => {
    await dashboardV4Client.deleteAccount(accountId);

    expect(http.delete).toHaveBeenCalledWith(`/accounts/${accountId}`);
  });

  it('restores an account through the V4 endpoint', async () => {
    await dashboardV4Client.restoreAccount(accountId);

    expect(http.put).toHaveBeenCalledWith(
      `/accounts/${accountId}/restore`,
    );
  });
});
