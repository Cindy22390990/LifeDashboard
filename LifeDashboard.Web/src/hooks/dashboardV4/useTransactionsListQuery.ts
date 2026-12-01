import { useQuery } from '@tanstack/react-query';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { ApiError } from '../../api/dashboardV4/apiError';
import type {
  TransactionListFilter,
  TransactionListResponseDto,
} from '../../api/dashboard-v4/dto/transactionDto';
import { dashboardV4Keys } from '../../api/queryKeys';

/**
 * GET /api/transactions 後端已支援、但 TransactionListFilter 尚未宣告的查詢參數。
 * 不修改 DTO contract，先在 hook 層擴充；命名與後端 query string 一致。
 */
export interface TransactionsListQueryFilter extends TransactionListFilter {
  accountId?: string;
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
