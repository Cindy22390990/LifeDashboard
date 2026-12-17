import { useQuery } from '@tanstack/react-query';
import type { ApiError } from '../../api/dashboardV4/apiError';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type {
  AccountMutationResponseDto,
  AccountTypeMutationValue,
} from '../../api/dashboard-v4/dto/accountMutationDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import type { AccountIconKey } from '../../domain/accountIcons';

export interface AccountDetailQueryData {
  id: string;
  name: string;
  type: AccountTypeMutationValue;
  balance: number;
  iconKey: AccountIconKey | null;
  isDisabled: boolean;
}

export function useAccountDetailQuery(accountId: string | null) {
  return useQuery<AccountMutationResponseDto, ApiError, AccountDetailQueryData>({
    queryKey: dashboardV4Keys.accounts.detail(accountId ?? 'disabled'),
    queryFn: () => {
      if (!accountId) throw new Error('Account ID is required.');
      return dashboardV4Client.getAccountDetails(accountId);
    },
    select: (account) => ({
      id: account.id,
      name: account.name,
      type: account.type,
      balance: account.currentBalance,
      iconKey: account.iconKey ?? null,
      isDisabled: account.isDisabled,
    }),
    enabled: accountId !== null,
  });
}
