import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { ApiError } from '../../api/dashboardV4/apiError';
import type { PreferenceDto } from '../../api/dashboard-v4/dto/preferenceDto';
import { invalidateAfterAccountWrite } from './invalidateAfterAccountWrite';

export function useSetDefaultExpenseAccountMutation() {
  const queryClient = useQueryClient();

  return useMutation<PreferenceDto, ApiError, string | null>({
    mutationFn: (defaultExpenseAccountId) =>
      dashboardV4Client.setDefaultExpenseAccount({
        defaultExpenseAccountId,
      }),
    onSuccess: () => invalidateAfterAccountWrite(queryClient),
  });
}
