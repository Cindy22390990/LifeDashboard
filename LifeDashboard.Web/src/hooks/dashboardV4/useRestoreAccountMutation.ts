import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { ApiError } from '../../api/dashboardV4/apiError';
import { invalidateAfterAccountWrite } from './invalidateAfterAccountWrite';

export function useRestoreAccountMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, string>({
    mutationFn: (id) => dashboardV4Client.restoreAccount(id),
    onSuccess: () => invalidateAfterAccountWrite(queryClient),
  });
}
