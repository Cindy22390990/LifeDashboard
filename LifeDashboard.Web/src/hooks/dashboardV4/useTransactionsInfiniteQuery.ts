import { useInfiniteQuery, type InfiniteData } from '@tanstack/react-query';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { ApiError } from '../../api/dashboardV4/apiError';
import type { TransactionListResponseDto } from '../../api/dashboard-v4/dto/transactionDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import type { TransactionsListQueryFilter } from './useTransactionsListQuery';

/** 與後端 GET /api/transactions 的預設 pageSize 一致。 */
export const TRANSACTIONS_DEFAULT_PAGE_SIZE = 20;

/** page 由 infinite query 的 pageParam 控制，不屬於 filter。 */
export type TransactionsInfiniteQueryFilter = Omit<
  TransactionsListQueryFilter,
  'page'
>;

/**
 * 交易列表（無限載入）。回傳 React Query 原始結果（data.pages / data.pageParams）。
 * flatten、mapper、grouping 由 presentation layer 處理。
 *
 * queryKey 以 dashboardV4Keys.transactions.list(filter) 為前綴，再加 'infinite'：
 * 與 useTransactionsListQuery 的資料形狀不同，不能共用同一個 key。
 * 以 list(filter) 或 transactions.all() invalidate 時仍會一併失效。
 *
 * 不依賴 totalCount（後端未回傳）：
 * 最後一頁 items.length < pageSize 視為沒有下一頁。
 */
export function useTransactionsInfiniteQuery(
  filter: TransactionsInfiniteQueryFilter = {},
) {
  const pageSize = filter.pageSize ?? TRANSACTIONS_DEFAULT_PAGE_SIZE;

  return useInfiniteQuery<
    TransactionListResponseDto,
    ApiError,
    InfiniteData<TransactionListResponseDto, number>,
    readonly unknown[],
    number
  >({
    queryKey: [
      ...dashboardV4Keys.transactions.list({ ...filter, pageSize }),
      'infinite',
    ],
    initialPageParam: 1,
    queryFn: ({ pageParam }) =>
      dashboardV4Client.getTransactions({
        ...filter,
        pageSize,
        page: pageParam,
      }),
    getNextPageParam: (lastPage, _allPages, lastPageParam) =>
      (lastPage.items?.length ?? 0) < pageSize ? undefined : lastPageParam + 1,
  });
}
