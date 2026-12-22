import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { ApiError } from '../../api/dashboardV4/apiError';
import type { UpdateFixedCommitmentRequestDto } from '../../api/dashboard-v4/dto/fixedCommitmentMutationDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { invalidateBudgetRadarQueries } from './invalidateAfterTransactionWrite';

interface UpdateFixedCommitmentVariables {
  id: string;
  request: UpdateFixedCommitmentRequestDto;
}

export function useUpdateFixedCommitmentMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, UpdateFixedCommitmentVariables>({
    mutationFn: ({ id, request }) =>
      dashboardV4Client.updateFixedCommitment(id, request),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: dashboardV4Keys.fixedCommitments.all(),
        }),
        invalidateBudgetRadarQueries(queryClient),
      ]),
  });
}
