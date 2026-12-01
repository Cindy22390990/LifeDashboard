import type { AccountsApiResponseDto } from './types';

export const accountsMockResponse: AccountsApiResponseDto = {
  totalAssets: 63721,
  items: [
    {
      id: 'acct-1',
      name: '華南銀行',
      accountType: 'Cashflow',
      balance: 42821,
    },
    {
      id: 'acct-2',
      name: '國泰',
      accountType: 'Cashflow',
      balance: 10800,
    },
    {
      id: 'acct-3',
      name: '食物 / 現金',
      accountType: 'Cashflow',
      balance: 10100,
    },
  ],
};
