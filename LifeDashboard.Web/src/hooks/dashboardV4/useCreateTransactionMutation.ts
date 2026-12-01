import { useMutation, useQueryClient } from '@tanstack/react-query';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { ApiError } from '../../api/dashboardV4/apiError';
import type {
  CreateTransactionRequest,
  TransactionItemDto,
} from '../../api/dashboard-v4/dto/transactionDto';
import { invalidateAfterTransactionWrite } from './invalidateAfterTransactionWrite';

/**
 * 完整新增交易（POST /api/transactions）：Expense、Income、Transfer。
 *
 * 成功後 invalidate 交易列表（infinite query 會重新取得）、首頁、帳戶與資產；
 * 不手動改寫 cache。不處理 UI，錯誤（ApiError）由呼叫端顯示。
 */
export function useCreateTransactionMutation() {
  const queryClient = useQueryClient();

  return useMutation<
    TransactionItemDto,
    ApiError,
    CreateTransactionRequest
  >({
    mutationFn: (request) => dashboardV4Client.createTransaction(request),
    onSuccess: () => invalidateAfterTransactionWrite(queryClient),
  });
}
