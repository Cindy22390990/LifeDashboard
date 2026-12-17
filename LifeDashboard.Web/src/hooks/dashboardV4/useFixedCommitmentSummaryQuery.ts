import { useQuery } from '@tanstack/react-query';
import type { ApiError } from '../../api/dashboardV4/apiError';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { FixedCommitmentSummaryDto } from '../../api/dashboard-v4/dto/fixedCommitmentsReadDto';
import { dashboardV4Keys } from '../../api/queryKeys';

export function useFixedCommitmentSummaryQuery(month: string) {
  return useQuery<FixedCommitmentSummaryDto, ApiError>({
    queryKey: dashboardV4Keys.fixedCommitments.summary(month),
    queryFn: () => dashboardV4Client.getFixedCommitmentSummary(month),
  });
}
