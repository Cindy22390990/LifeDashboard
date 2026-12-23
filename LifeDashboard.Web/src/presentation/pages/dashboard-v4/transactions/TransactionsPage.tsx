import { useMemo, useState } from 'react';
import { TransactionToolbar } from '../../../components/dashboard-v4/transactions/TransactionToolbar';
import { TransactionSummaryCards } from '../../../components/dashboard-v4/transactions/TransactionSummaryCards';
import { TransactionList } from '../../../components/dashboard-v4/transactions/TransactionList';
import { LoadMoreBar } from '../../../components/dashboard-v4/transactions/LoadMoreBar';
import { TransactionBottomSheet } from '../../../components/dashboard-v4/common/TransactionBottomSheet';
import { useDebouncedValue } from '../../../../hooks/useDebouncedValue';
import { useAccountsReadQuery } from '../../../../hooks/dashboardV4/useAccountsReadQuery';
import { useTransactionsReadQuery } from '../../../../hooks/dashboardV4/useTransactionsReadQuery';
import { useDeleteTransactionMutation } from '../../../../hooks/dashboardV4/useDeleteTransactionMutation';
import type { ApiError } from '../../../../api/dashboardV4/apiError';
import {
  mapTransactionDateGroups,
  mapTransactionListResponse,
} from './transactionMapper';
import type { TransactionFilterStateViewModel } from './types';
import type { TransactionViewModel } from './types';
import './TransactionsPage.css';

const SEARCH_DEBOUNCE_MS = 350;

function getCurrentMonth(): string {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

function getDeleteErrorMessage(error: ApiError): string {
  if (error.type.endsWith('/insufficient-balance')) {
    return '帳戶餘額不足，無法完成刪除。';
  }

  if (error.type.endsWith('/concurrency-conflict')) {
    return '資料已被其他操作更新，請重新載入後再試。';
  }

  if (error.status === 409 || error.type.endsWith('/conflict')) {
    return '此交易目前無法刪除。';
  }

  if (error.status === 404 || error.type.endsWith('/not-found')) {
    return '找不到此筆交易，可能已被刪除。';
  }

  if (error.status === undefined) {
    return error.detail;
  }

  return '無法刪除交易，請稍後再試。';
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
  const [transactionToDelete, setTransactionToDelete] =
    useState<TransactionViewModel | null>(null);
  const deleteMutation = useDeleteTransactionMutation();

  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    hasNextPage,
    isFetchingNextPage,
    fetchNextPage,
  } = useTransactionsReadQuery(apiFilter);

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
  const currentPage = data?.pages.length ?? 0;

  const hasLoaded = data !== undefined;
  const closeDeleteConfirmation = () => {
    if (deleteMutation.isPending) return;
    setTransactionToDelete(null);
    deleteMutation.reset();
  };
  const confirmDelete = () => {
    if (!transactionToDelete) return;
    deleteMutation.mutate(transactionToDelete.id, {
      onSuccess: () => setTransactionToDelete(null),
    });
  };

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
        onMonthChange={(value) => {
          setFilterState((current) => ({
            ...current,
            selectedMonth: value,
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
            {error?.detail || '請稍後重試。'}
          </p>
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
            onDelete={(transaction) => {
              deleteMutation.reset();
              setTransactionToDelete(transaction);
            }}
          />
          <LoadMoreBar
            loadedCount={transactions.length}
            hasMore={hasNextPage}
            isLoading={isFetchingNextPage}
            currentPage={currentPage}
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
      {transactionToDelete && (
        <div
          className="transaction-delete-dialog-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDeleteConfirmation();
            }
          }}
          role="presentation"
        >
          <section
            aria-describedby="transaction-delete-description"
            aria-labelledby="transaction-delete-title"
            aria-modal="true"
            className="transaction-delete-dialog"
            onKeyDown={(event) => {
              if (event.key === 'Escape') {
                closeDeleteConfirmation();
              }
            }}
            role="dialog"
          >
            <h2 id="transaction-delete-title">刪除交易</h2>
            <p id="transaction-delete-description">
              確定要刪除「{transactionToDelete.title}」這筆交易嗎？
            </p>
            {deleteMutation.error && (
              <p className="transaction-delete-dialog__error" role="alert">
                {getDeleteErrorMessage(deleteMutation.error)}
              </p>
            )}
            <div className="transaction-delete-dialog__actions">
              <button
                disabled={deleteMutation.isPending}
                onClick={closeDeleteConfirmation}
                type="button"
              >
                取消
              </button>
              <button
                disabled={deleteMutation.isPending}
                onClick={confirmDelete}
                type="button"
              >
                {deleteMutation.isPending ? '正在刪除…' : '確認刪除'}
              </button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
