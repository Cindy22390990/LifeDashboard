import { AccountType, type AccountType as AccountTypeValue } from './Account';

export const ACCOUNT_ICON_REGISTRY = {
  bank: { label: '銀行', symbol: '🏦' },
  wallet: { label: '錢包', symbol: '👛' },
  cash: { label: '現金', symbol: '💵' },
  card: { label: '卡片', symbol: '💳' },
  'piggy-bank': { label: '存錢筒', symbol: '🐷' },
  investment: { label: '投資', symbol: '📈' },
} as const;

export type AccountIconKey = keyof typeof ACCOUNT_ICON_REGISTRY;
export type AccountIconAccountType =
  | AccountTypeValue
  | 'cashflow'
  | 'saving'
  | 'invest'
  | 'unknown';

export const ACCOUNT_ICON_OPTIONS = [
  { key: 'bank', ...ACCOUNT_ICON_REGISTRY.bank },
  { key: 'wallet', ...ACCOUNT_ICON_REGISTRY.wallet },
  { key: 'cash', ...ACCOUNT_ICON_REGISTRY.cash },
  { key: 'card', ...ACCOUNT_ICON_REGISTRY.card },
  { key: 'piggy-bank', ...ACCOUNT_ICON_REGISTRY['piggy-bank'] },
  { key: 'investment', ...ACCOUNT_ICON_REGISTRY.investment },
] as const;

export function isAccountIconKey(value: unknown): value is AccountIconKey {
  return typeof value === 'string'
    && Object.prototype.hasOwnProperty.call(ACCOUNT_ICON_REGISTRY, value);
}

export function getDefaultAccountIconKey(
  accountType: AccountIconAccountType,
): AccountIconKey {
  switch (accountType) {
    case AccountType.Saving:
    case 'saving':
      return 'piggy-bank';
    case AccountType.Invest:
    case 'invest':
      return 'investment';
    case AccountType.Cashflow:
    case 'cashflow':
    case 'unknown':
    default:
      return 'wallet';
  }
}

export function resolveAccountIconKey(
  iconKey: string | null | undefined,
  accountType: AccountIconAccountType,
): AccountIconKey {
  return isAccountIconKey(iconKey)
    ? iconKey
    : getDefaultAccountIconKey(accountType);
}
