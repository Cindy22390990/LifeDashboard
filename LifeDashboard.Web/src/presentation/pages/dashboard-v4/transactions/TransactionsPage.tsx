import { useMemo, useState } from 'react';
import { TransactionToolbar } from '../../../components/dashboard-v4/transactions/TransactionToolbar';
import { TransactionSummaryCards } from '../../../components/dashboard-v4/transactions/TransactionSummaryCards';
import { TransactionList } from '../../../components/dashboard-v4/transactions/TransactionList';
import { LoadMoreBar } from '../../../components/dashboard-v4/transactions/LoadMoreBar';
import { TransactionBottomSheet } from '../../../components/dashboard-v4/common/TransactionBottomSheet';
import { useDebouncedValue } from '../../../../hooks/useDebouncedValue';
import { useAccountsReadQuery } from '../../../../hooks/dashboardV4/useAccountsReadQuery';
import { useTransactionsInfiniteQuery } from '../../../../hooks/dashboardV4/useTransactionsInfiniteQuery';
import {
  mapTransactionDateGroups,
  mapTransactionListResponse,
} from './transactionMapper';
import type { TransactionFilterStateViewModel } from './types';
import './TransactionsPage.css';

const SEARCH_DEBOUNCE_MS = 350;

function getCurrentMonth(): string {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function TransactionsPage() {
  const accountsQuery = useAccountsReadQuery();
  const [filterState, setFilterState] = useState<TransactionFilterStateViewModel>({
    query: '',
    selectedMonth: getCurrentMonth(),
    account: '',
    type: 'all',
  });

  // 輸入框直接讀 filterState.query（即時更新）；只有送往 API 的 keyword 延遲更新。
  const debouncedQuery = useDebouncedValue(
    filterState.query,
    SEARCH_DEBOUNCE_MS,
  );

  // selectedMonth（'yyyy-MM'）-> year / month；兩者一律同時傳入。
  // type：'all' 不傳（undefined）；income / expense -> 'Income' / 'Expense'。
  const apiFilter = useMemo(() => {
    const [year, month] = filterState.selectedMonth.split('-').map(Number);
    const type =
      filterState.type === 'income'
        ? ('Income' as const)
        : filterState.type === 'expense'
          ? ('Expense' as const)
          : undefined;

    // 空白搜尋不送 keyword（undefined），避免送出空字串。
    const keyword = debouncedQuery.trim() || undefined;

    return {
      year,
      month,
      type,
      keyword,
      accountId: filterState.account || undefined,
    };
  }, [
    filterState.account,
    filterState.selectedMonth,
    filterState.type,
    debouncedQuery,
  ]);

  const [isCreateOpen, setIsCreateOpen] = useState(false);

  const {
    data,
    isLoading,
    isError,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useTransactionsInfiniteQuery(apiFilter);

  const monthLabel = useMemo(() => {
    const [year, month] = filterState.selectedMonth.split('-').map(Number);
    const date = new Date(year, month - 1, 1);
    return `${date.getFullYear()}年${date.getMonth() + 1}月`;
  }, [filterState.selectedMonth]);

  // API DTO -> ViewModel：每頁 mapping 後在 Page 層合併。
  const mappedPages = useMemo(
    () => (data?.pages ?? []).map(mapTransactionListResponse),
    [data],
  );
  const transactions = useMemo(
    () => mappedPages.flatMap((page) => page.transactions),
    [mappedPages],
  );
  const summary = mappedPages[0]?.summary;
  const transactionGroups = useMemo(
    () => mapTransactionDateGroups(transactions),
    [transactions],
  );
  const accountOptions = useMemo(
    () => (accountsQuery.data?.items ?? []).map(({ id, name }) => ({ id, name })),
    [accountsQuery.data],
  );
  const totalPages = data?.pages[0]
    ? Math.ceil(data.pages[0].totalCount / data.pages[0].pageSize)
    : 0;
  const currentPage = data?.pages.length ?? 0;

  const hasLoaded = data !== undefined;

  return (
    <main className="transactions-page">
      <TransactionToolbar
        monthLabel={monthLabel}
        filter={filterState}
        accounts={accountOptions}
        onCreate={() => setIsCreateOpen(true)}
        onQueryChange={(value) => {
          setFilterState((current) => ({
            ...current,
            query: value,
          }));
        }}
        onAccountChange={(value) => {
          setFilterState((current) => ({
            ...current,
            account: value,
          }));
        }}
        onFilterChange={(value) => {
          setFilterState((current) => ({
            ...current,
            type: value,
          }));
        }}
        onPreviousMonth={() => {
          setFilterState((current) => {
            const [year, month] = current.selectedMonth.split('-').map(Number);
            const date = new Date(year, month - 2, 1);
            return {
              ...current,
              selectedMonth: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
            };
          });
        }}
        onNextMonth={() => {
          setFilterState((current) => {
            const [year, month] = current.selectedMonth.split('-').map(Number);
            const date = new Date(year, month, 1);
            return {
              ...current,
              selectedMonth: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`,
            };
          });
        }}
      />
      {summary && <TransactionSummaryCards summary={summary} />}

      {isLoading && (
        <section className="transaction-list-empty" role="status">
          <strong>載入中…</strong>
        </section>
      )}

      {isError && (
        <section className="transaction-list-empty" role="alert">
          <strong>無法載入交易紀錄</strong>
          <p>
            <button type="button" onClick={() => void refetch()}>
              重試
            </button>
          </p>
        </section>
      )}

      {hasLoaded && (
        <>
          <TransactionList
            groups={transactionGroups}
            empty={transactions.length === 0}
          />
          <LoadMoreBar
            loadedCount={transactions.length}
            hasMore={hasNextPage}
            isLoading={isFetchingNextPage}
            currentPage={currentPage}
            totalPages={totalPages}
            onLoadMore={() => {
              if (hasNextPage && !isFetchingNextPage) {
                void fetchNextPage();
              }
            }}
          />
        </>
      )}

      {/* 條件式掛載：每次開啟都是全新的表單 state。成功後列表由 invalidate 自動重新取得。 */}
      {isCreateOpen && (
        <TransactionBottomSheet onClose={() => setIsCreateOpen(false)} />
      )}
    </main>
  );
}
