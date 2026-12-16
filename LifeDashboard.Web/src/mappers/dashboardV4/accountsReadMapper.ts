import type { AccountsReadDto } from '../../api/dashboard-v4/dto/accountsReadDto';
import type {
  V4AccountsReadViewModel,
  V4AccountType,
} from './viewModels';
import { resolveAccountIconKey } from '../../domain/accountIcons';

function mapAccountType(value: string | null | undefined): V4AccountType {
  switch (value?.trim().toLowerCase()) {
    case 'cashflow':
      return 'cashflow';
    case 'saving':
      return 'saving';
    case 'invest':
      return 'invest';
    default:
      return 'unknown';
  }
}

export function mapV4AccountsRead(
  dto: AccountsReadDto,
): V4AccountsReadViewModel {
  return {
    totalAssets: dto.totalAssets,
    items: (dto.items ?? []).map((account) => {
      const accountType = mapAccountType(account.accountType);

      return {
        id: account.id,
        name: account.name?.trim() || 'Unnamed Account',
        accountType,
        balance: account.balance,
        isDisabled: account.isDisabled,
        iconKey: resolveAccountIconKey(account.iconKey, accountType),
      };
    }),
  };
}
