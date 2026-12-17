import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { ApiError } from '../../api/dashboardV4/apiError';
import { invalidateAfterTransactionWrite } from './invalidateAfterTransactionWrite';

export function useDeleteTransactionMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, string>({
    mutationFn: (id) => dashboardV4Client.deleteTransaction(id),
    onSuccess: () => invalidateAfterTransactionWrite(queryClient),
  });
}
