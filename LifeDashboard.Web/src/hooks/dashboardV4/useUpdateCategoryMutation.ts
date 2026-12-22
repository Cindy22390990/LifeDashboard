import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { ApiError } from '../../api/dashboardV4/apiError';
import type { UpdateCategoryRequestDto } from '../../api/dashboard-v4/dto/categoryMutationDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { invalidateBudgetRadarQueries } from './invalidateAfterTransactionWrite';

interface UpdateCategoryVariables {
  id: string;
  request: UpdateCategoryRequestDto;
}

export function useUpdateCategoryMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, UpdateCategoryVariables>({
    mutationFn: ({ id, request }) =>
      dashboardV4Client.updateCategory(id, request),
    onSuccess: () =>
      Promise.all([
        queryClient.invalidateQueries({
          queryKey: dashboardV4Keys.categories.all(),
        }),
        invalidateBudgetRadarQueries(queryClient),
      ]),
  });
}
