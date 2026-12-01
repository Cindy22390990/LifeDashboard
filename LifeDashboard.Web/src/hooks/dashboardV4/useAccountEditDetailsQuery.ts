import { useQuery } from '@tanstack/react-query';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { dashboardV4Keys } from '../../api/queryKeys';
import type { ApiError } from '../../api/dashboardV4/apiError';
import type { AccountMutationResponseDto } from '../../api/dashboard-v4/dto/accountMutationDto';

export function useAccountEditDetailsQuery(accountId: string | null) {
  return useQuery<AccountMutationResponseDto, ApiError>({
    queryKey: accountId
      ? dashboardV4Keys.accounts.editDetails(accountId)
      : dashboardV4Keys.accounts.editDetails('disabled'),
    queryFn: () => {
      if (!accountId) throw new Error('Account ID is required.');
      return dashboardV4Client.getAccountDetails(accountId);
    },
    enabled: accountId !== null,
  });
}
