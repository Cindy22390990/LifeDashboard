import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiError } from '../../api/dashboardV4/apiError';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { dashboardV4Keys } from '../../api/queryKeys';

export function useDeleteGoalMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, number>({
    mutationFn: (id) => dashboardV4Client.deleteGoal(id),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: dashboardV4Keys.plan.goals(),
      }),
  });
}
