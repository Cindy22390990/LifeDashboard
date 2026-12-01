import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { ApiError } from '../../api/dashboardV4/apiError';
import type { UpdateAccountRequestDto } from '../../api/dashboard-v4/dto/accountMutationDto';
import { invalidateAfterAccountWrite } from './invalidateAfterAccountWrite';

interface UpdateAccountVariables {
  id: string;
  request: UpdateAccountRequestDto;
}

export function useUpdateAccountMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, UpdateAccountVariables>({
    mutationFn: ({ id, request }) =>
      dashboardV4Client.updateAccount(id, request),
    onSuccess: () => invalidateAfterAccountWrite(queryClient),
  });
}
