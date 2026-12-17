import { describe, expect, it } from 'vitest';
import type { AccountsReadDto } from '../../api/dashboard-v4/dto/accountsReadDto';
import { mapV4AccountsRead } from './accountsReadMapper';

describe('mapV4AccountsRead account icons', () => {
  it('preserves stored keys and applies type fallbacks for accounts without one', () => {
    const dto: AccountsReadDto = {
      totalAssets: 300,
      items: [
        {
          id: 'account-with-icon',
          name: 'Daily',
          accountType: 'Cashflow',
          balance: 100,
          isDisabled: false,
          iconKey: 'bank',
        },
        {
          id: 'legacy-account',
          name: 'Savings',
          accountType: 'Saving',
          balance: 200,
          isDisabled: false,
          iconKey: null,
        },
      ],
    };

    const result = mapV4AccountsRead(dto);

    expect(result.items.map((account) => account.iconKey)).toEqual([
      'bank',
      'piggy-bank',
    ]);
  });
});
