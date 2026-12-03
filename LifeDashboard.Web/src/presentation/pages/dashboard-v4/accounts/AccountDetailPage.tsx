import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { formatSensitiveMoney } from '../../../../i18n/formatters';
import { useAccountsReadQuery } from '../../../../hooks/dashboardV4/useAccountsReadQuery';
import { useTransactionsInfiniteQuery } from '../../../../hooks/dashboardV4/useTransactionsInfiniteQuery';
import { mapTransactionDateGroups, mapTransactionListResponse } from '../transactions/transactionMapper';
import { TransactionDateGroup } from '../../../components/dashboard-v4/transactions/TransactionDateGroup';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';
import type { AccountViewModel } from './types';
import './AccountDetailPage.css';

function AccountDetailMessage({
  title,
  message,
  onRetry,
}: {
  title: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <main className="v4-feature-page account-detail-page">
      <Link className="account-detail-page__back-link" to="/dashboard-v4/accounts">
        ← 返回帳戶
      </Link>
      <section className="account-detail-page__state" role={onRetry ? 'alert' : 'status'}>
        <h1>{title}</h1>
        <p>{message}</p>
        {onRetry && (
          <button type="button" onClick={onRetry}>
            重試
          </button>
        )}
      </section>
    </main>
  );
}

function AccountDetailContent({ account }: { account: AccountViewModel }) {
  const isAmountHidden = usePrivacyDisplayStore((state) => state.isAmountHidden);
  const transactionsQuery = useTransactionsInfiniteQuery({
    accountId: account.id,
  });
  const transactionPages = transactionsQuery.data?.pages;
  const transactions = useMemo(
    () => (transactionPages ?? []).flatMap(
      (page) => mapTransactionListResponse(page).transactions,
    ),
    [transactionPages],
  );
  const transactionGroups = useMemo(
    () => mapTransactionDateGroups(transactions),
    [transactions],
  );

  return (
    <main
      className="v4-feature-page account-detail-page"
      aria-busy={transactionsQuery.isFetching}
    >
      <Link className="account-detail-page__back-link" to="/dashboard-v4/accounts">
        ← 返回帳戶
      </Link>

      <header className="account-detail-page__heading">
        <p>帳戶明細</p>
        <h1>{account.name}</h1>
        <span>{account.accountType}</span>
      </header>

      <section className="account-detail-page__balance" aria-label="帳戶餘額">
        <p>目前餘額</p>
        <strong>
          {formatSensitiveMoney(account.balance, 'zh-TW', isAmountHidden)}
        </strong>
      </section>

      <section
        className="account-detail-page__transactions"
        aria-labelledby="account-detail-transactions-title"
      >
        <h2 id="account-detail-transactions-title">交易紀錄</h2>

        {transactionsQuery.isPending && (
          <p className="account-detail-page__state" role="status">
            正在載入交易紀錄…
          </p>
        )}

        {transactionsQuery.isError && (
          <section className="account-detail-page__state" role="alert">
            <p>無法載入交易紀錄，請稍後再試。</p>
            <button
              type="button"
              onClick={() => void transactionsQuery.refetch()}
            >
              重試
            </button>
          </section>
        )}

        {transactionsQuery.data && transactions.length === 0 && (
          <p className="account-detail-page__state" role="status">
            尚無交易紀錄。
          </p>
        )}

        {transactions.length > 0 && (
          <div className="transaction-list">
            {transactionGroups.map((group) => (
              <TransactionDateGroup key={group.date} group={group} />
            ))}
          </div>
        )}

        {transactionsQuery.hasNextPage && (
          <button
            className="account-detail-page__load-more"
            type="button"
            onClick={() => void transactionsQuery.fetchNextPage()}
            disabled={transactionsQuery.isFetchingNextPage}
          >
            {transactionsQuery.isFetchingNextPage ? '載入中…' : '載入更多'}
          </button>
        )}
      </section>
    </main>
  );
}

export function AccountDetailPage() {
  const { accountId } = useParams<{ accountId: string }>();
  const accountsQuery = useAccountsReadQuery();

  if (!accountId) {
    return (
      <AccountDetailMessage
        title="找不到帳戶"
        message="網址中缺少帳戶識別碼。"
      />
    );
  }

  if (accountsQuery.isPending) {
    return (
      <main className="v4-feature-page account-detail-page">
        <p className="account-detail-page__state" role="status">
          正在載入帳戶資料…
        </p>
      </main>
    );
  }

  if (accountsQuery.isError && !accountsQuery.data) {
    return (
      <AccountDetailMessage
        title="無法載入帳戶"
        message={accountsQuery.error.detail || '請稍後再試。'}
        onRetry={() => void accountsQuery.refetch()}
      />
    );
  }

  const account = accountsQuery.data?.items.find((item) => item.id === accountId);
  if (!account) {
    return (
      <AccountDetailMessage
        title="找不到帳戶"
        message="此帳戶不存在或目前無法檢視。"
      />
    );
  }

  return <AccountDetailContent account={account} />;
}
