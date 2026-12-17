import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiError } from '../../api/dashboardV4/apiError';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { GoalDepositRequestDto } from '../../api/dashboard-v4/dto/goalsMutationDto';
import type { GoalReadDto } from '../../api/dashboard-v4/dto/goalsReadDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { invalidateAfterTransactionWrite } from './invalidateAfterTransactionWrite';

export interface DepositGoalMutationVariables {
  id: number;
  request: GoalDepositRequestDto;
}

export function useDepositGoalMutation() {
  const queryClient = useQueryClient();

  return useMutation<
    GoalReadDto,
    ApiError,
    DepositGoalMutationVariables
  >({
    mutationFn: ({ id, request }) => dashboardV4Client.depositGoal(id, request),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: dashboardV4Keys.plan.goals(),
        }),
        invalidateAfterTransactionWrite(queryClient),
      ]),
  });
}
