import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { ApiError } from '../../api/dashboardV4/apiError';
import { dashboardV4Keys } from '../../api/queryKeys';

export function useDeleteFixedCommitmentMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, string>({
    mutationFn: (id) => dashboardV4Client.deleteFixedCommitment(id),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: dashboardV4Keys.fixedCommitments.all(),
      }),
  });
}
