import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ApiError } from '../../api/dashboardV4/apiError';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { GoalPurchaseRequestDto } from '../../api/dashboard-v4/dto/goalsMutationDto';
import type { GoalReadDto } from '../../api/dashboard-v4/dto/goalsReadDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { invalidateAfterTransactionWrite } from './invalidateAfterTransactionWrite';

export interface PurchaseGoalMutationVariables {
  id: number;
  request: GoalPurchaseRequestDto;
}

export function usePurchaseGoalMutation() {
  const queryClient = useQueryClient();

  return useMutation<
    GoalReadDto,
    ApiError,
    PurchaseGoalMutationVariables
  >({
    mutationFn: ({ id, request }) => dashboardV4Client.purchaseGoal(id, request),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: dashboardV4Keys.plan.goals(),
        }),
        invalidateAfterTransactionWrite(queryClient),
      ]),
  });
}
