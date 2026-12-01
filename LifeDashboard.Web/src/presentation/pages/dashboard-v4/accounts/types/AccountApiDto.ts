export type AccountApiType =
  | 'Cashflow'
  | 'Saving'
  | 'Invest'
  | 'Unknown';

export interface AccountApiItemDto {
  id: string;
  name: string;
  accountType: AccountApiType;
  balance: number;
}

export interface AccountsApiResponseDto {
  totalAssets: number;
  items: AccountApiItemDto[];
}
