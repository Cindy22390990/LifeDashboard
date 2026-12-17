import type { V4AccountType } from '../../../../../mappers/dashboardV4/viewModels';

export function getDashboardAccountTypeLabel(accountType: V4AccountType): string {
  switch (accountType) {
    case 'cashflow':
      return '現金流';
    case 'saving':
      return '儲蓄';
    case 'invest':
      return '投資';
    default:
      return '未知';
  }
}