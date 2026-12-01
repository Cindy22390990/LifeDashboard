import type {
  V4AccountReadItemViewModel,
  V4AccountType,
} from '../../../../../mappers/dashboardV4';

export type AccountViewModelType = V4AccountType;
export type AccountViewModel = V4AccountReadItemViewModel;

export interface AccountsViewModel {
  totalAssets: number;
  accountCount: number;
  items: AccountViewModel[];
}
