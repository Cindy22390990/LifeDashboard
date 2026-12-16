import type { AccountIconKey } from '../../../domain/accountIcons';

export interface AccountReadItemDto {
  id: string;
  name: string;
  accountType: 'Cashflow' | 'Saving' | 'Invest' | 'Unknown';
  balance: number;
  isDisabled: boolean;
  iconKey?: AccountIconKey | null;
}

export interface AccountsReadDto {
  totalAssets: number;
  items: AccountReadItemDto[];
}
