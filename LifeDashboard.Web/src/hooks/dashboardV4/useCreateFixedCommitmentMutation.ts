import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { ApiError } from '../../api/dashboardV4/apiError';
import type { FixedCommitmentReadDto } from '../../api/dashboard-v4/dto/fixedCommitmentsReadDto';
import type { CreateFixedCommitmentRequestDto } from '../../api/dashboard-v4/dto/fixedCommitmentMutationDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { invalidateBudgetRadarQueries } from './invalidateAfterTransactionWrite';

export function useCreateFixedCommitmentMutation() {
  const queryClient = useQueryClient();

  return useMutation<
    FixedCommitmentReadDto,
    ApiError,
    CreateFixedCommitmentRequestDto
  >({
    mutationFn: (request) => dashboardV4Client.createFixedCommitment(request),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: dashboardV4Keys.fixedCommitments.all(),
        }),
        invalidateBudgetRadarQueries(queryClient),
      ]),
  });
}
