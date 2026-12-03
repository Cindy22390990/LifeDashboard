import { useQuery } from '@tanstack/react-query';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { ApiError } from '../../api/dashboardV4/apiError';
import type {
  TransactionListFilter,
  TransactionListResponseDto,
} from '../../api/dashboard-v4/dto/transactionDto';
import { dashboardV4Keys } from '../../api/queryKeys';

/** Query string parameters supported by GET /api/transactions but not in the base DTO. */
export interface TransactionsListQueryFilter extends TransactionListFilter {
  startDate?: string;
  endDate?: string;
}

/**
 * 讀取交易列表（原始 DTO）。
 * DTO -> ViewModel 的 mapper 由 presentation layer 處理。
 */
export function useTransactionsListQuery(
  filter: TransactionsListQueryFilter = {},
) {
  return useQuery<TransactionListResponseDto, ApiError>({
    queryKey: dashboardV4Keys.transactions.list(filter),
    queryFn: () => dashboardV4Client.getTransactions(filter),
  });
}
