import type {
  AccountsApiResponseDto,
  AccountsViewModel,
  AccountViewModel,
  AccountViewModelType,
} from './types';

function mapAccountType(
  value: AccountsApiResponseDto['items'][number]['accountType'],
): AccountViewModelType {
  switch (value) {
    case 'Cashflow':
      return 'cashflow';
    case 'Saving':
      return 'saving';
    case 'Invest':
      return 'invest';
    default:
      return 'unknown';
  }
}

export function mapAccountApiItem(
  dto: AccountsApiResponseDto['items'][number],
): AccountViewModel {
  return {
    id: dto.id,
    name: dto.name.trim() || '未命名帳戶',
    accountType: mapAccountType(dto.accountType),
    balance: dto.balance,
    isDisabled: false,
  };
}

export function mapAccountsApiResponse(
  dto: AccountsApiResponseDto,
): AccountsViewModel {
  const items = (dto.items ?? []).map(mapAccountApiItem);

  return {
    totalAssets: dto.totalAssets,
    accountCount: items.length,
    items,
  };
}
