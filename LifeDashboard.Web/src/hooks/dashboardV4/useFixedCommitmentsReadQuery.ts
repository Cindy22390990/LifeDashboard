import { useQuery } from '@tanstack/react-query';
import type { ApiError } from '../../api/dashboardV4/apiError';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { FixedCommitmentReadDto } from '../../api/dashboard-v4/dto/fixedCommitmentsReadDto';
import { dashboardV4Keys } from '../../api/queryKeys';

export function useFixedCommitmentsReadQuery() {
  return useQuery<FixedCommitmentReadDto[], ApiError>({
    queryKey: dashboardV4Keys.fixedCommitments.all(),
    queryFn: () => dashboardV4Client.getFixedCommitments(),
  });
}
