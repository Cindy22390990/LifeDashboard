import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiError } from '../../api/dashboardV4/apiError';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { CreateGoalRequestDto } from '../../api/dashboard-v4/dto/goalsMutationDto';
import type { GoalReadDto } from '../../api/dashboard-v4/dto/goalsReadDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { invalidateBudgetRadarQueries } from './invalidateAfterTransactionWrite';

export function useCreateGoalMutation() {
  const queryClient = useQueryClient();

  return useMutation<GoalReadDto, ApiError, CreateGoalRequestDto>({
    mutationFn: (request) => dashboardV4Client.createGoal(request),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: dashboardV4Keys.plan.goals(),
        }),
        invalidateBudgetRadarQueries(queryClient),
      ]),
  });
}
