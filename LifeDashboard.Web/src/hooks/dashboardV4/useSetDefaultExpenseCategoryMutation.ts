import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { ApiError } from '../../api/dashboardV4/apiError';
import type { PreferenceDto } from '../../api/dashboard-v4/dto/preferenceDto';
import { dashboardV4Keys } from '../../api/queryKeys';

export function useSetDefaultExpenseCategoryMutation() {
  const queryClient = useQueryClient();

  return useMutation<PreferenceDto, ApiError, string | null>({
    mutationFn: (defaultExpenseCategoryId) =>
      dashboardV4Client.setDefaultExpenseCategory({
        defaultExpenseCategoryId,
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: dashboardV4Keys.preferences.all(),
      }),
  });
}
