import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { ApiError } from '../../api/dashboardV4/apiError';
import type {
  QuickCreateTransactionRequest,
  TransactionItemDto,
} from '../../api/dashboard-v4/dto/transactionDto';
import { invalidateAfterTransactionWrite } from './invalidateAfterTransactionWrite';
import { ensureCategoryInitializationAllowsMutation } from './useCreateTransactionMutation';

export async function quickCreateTransactionMutationFn(
  request: QuickCreateTransactionRequest,
): Promise<TransactionItemDto> {
  ensureCategoryInitializationAllowsMutation();
  return dashboardV4Client.quickCreate(request);
}

/**
 * 快速新增交易（POST /api/transactions/quick）。
 *
 * payload 僅 { amount, note, transactionType }；
 * 帳戶、分類、日期由後端決定；不支援 Transfer。
 * 完整新增請用 useCreateTransactionMutation。
 */
export function useQuickCreateTransactionMutation() {
  const queryClient = useQueryClient();

  return useMutation<
    TransactionItemDto,
    ApiError,
    QuickCreateTransactionRequest
  >({
    mutationFn: quickCreateTransactionMutationFn,
    onSuccess: () => invalidateAfterTransactionWrite(queryClient),
  });
}
