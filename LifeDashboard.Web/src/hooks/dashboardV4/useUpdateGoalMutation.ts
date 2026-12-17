import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiError } from '../../api/dashboardV4/apiError';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { UpdateGoalRequestDto } from '../../api/dashboard-v4/dto/goalsMutationDto';
import { dashboardV4Keys } from '../../api/queryKeys';

export interface UpdateGoalMutationVariables {
  id: number;
  request: UpdateGoalRequestDto;
}

export function useUpdateGoalMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, UpdateGoalMutationVariables>({
    mutationFn: ({ id, request }) => dashboardV4Client.updateGoal(id, request),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: dashboardV4Keys.plan.goals(),
      }),
  });
}
