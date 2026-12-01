import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { ApiError } from '../../api/dashboardV4/apiError';
import type {
  AccountMutationResponseDto,
  CreateAccountRequestDto,
} from '../../api/dashboard-v4/dto/accountMutationDto';
import { invalidateAfterAccountWrite } from './invalidateAfterAccountWrite';

export function useCreateAccountMutation() {
  const queryClient = useQueryClient();

  return useMutation<
    AccountMutationResponseDto,
    ApiError,
    CreateAccountRequestDto
  >({
    mutationFn: (request) => dashboardV4Client.createAccount(request),
    onSuccess: () => invalidateAfterAccountWrite(queryClient),
  });
}
