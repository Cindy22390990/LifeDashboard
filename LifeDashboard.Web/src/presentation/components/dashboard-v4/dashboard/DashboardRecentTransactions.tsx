import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { formatDate, formatSensitiveMoney } from '../../../../i18n/formatters';
import { useTransactionsInfiniteQuery } from '../../../../hooks/dashboardV4/useTransactionsInfiniteQuery';
import { mapV4Transaction } from '../../../../mappers/dashboardV4';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';

export function DashboardRecentTransactions() {
  const { i18n } = useTranslation();
  const locale = i18n.resolvedLanguage ?? i18n.language;
  const isAmountHidden = usePrivacyDisplayStore((state) => state.isAmountHidden);
  const transactionsQuery = useTransactionsInfiniteQuery({ pageSize: 5 });
  const transactions = transactionsQuery.data?.pages
    .flatMap((page) => page.items ?? [])
    .map(mapV4Transaction) ?? [];

  return (
    <section className="v4-dashboard-section" aria-labelledby="v4-dashboard-recent-title">
      <div className="v4-dashboard-section__heading">
        <div>
          <p>最近活動</p>
          <h2 id="v4-dashboard-recent-title">最近交易</h2>
        </div>
        <Link to="/dashboard-v4/transactions">查看全部</Link>
      </div>
      <div className="v4-dashboard-recent-list">
        {transactionsQuery.isLoading ? (
          <p className="v4-dashboard-loading" role="status">正在載入最近交易…</p>
        ) : transactionsQuery.isError ? (
          <p className="v4-dashboard-loading" role="alert">
            {transactionsQuery.error instanceof Error
              ? transactionsQuery.error.message
              : '無法載入最近交易。'}
          </p>
        ) : transactions.length === 0 ? (
          <p className="v4-dashboard-loading" role="status">尚無交易紀錄。</p>
        ) : transactions.map((transaction) => {
          const type = transaction.transactionType;
          const tone = type === 'unknown' ? 'transfer' : type;
          const typeLabel = type === 'income'
            ? '收入'
            : type === 'expense'
              ? '支出'
              : type === 'transfer'
                ? '轉帳'
                : '交易';

          return (
            <article className="v4-dashboard-recent-row" key={transaction.id}>
              <span className={`v4-dashboard-recent-row__icon is-${tone}`}>
                {type === 'income'
                  ? '+'
                  : type === 'transfer'
                    ? '↔'
                    : type === 'expense'
                      ? '−'
                      : '?'}
              </span>
              <div>
                <strong>{transaction.title}</strong>
                <p>
                  {transaction.categoryName ?? typeLabel}
                  {' · '}
                  {transaction.accountName ?? '未指定帳戶'}
                  {' · '}
                  <time dateTime={transaction.transactionDate.isoDate}>
                    {formatDate(transaction.transactionDate.isoDate, locale, {
                      month: 'short',
                      day: '2-digit',
                    })}
                  </time>
                </p>
              </div>
              <strong className={`v4-dashboard-recent-row__amount is-${tone}`}>
                {formatSensitiveMoney(
                  transaction.amount,
                  locale,
                  isAmountHidden,
                  {
                    amountSign: type === 'income'
                      ? 'positive'
                      : type === 'expense'
                        ? 'negative'
                        : undefined,
                  },
                )}
              </strong>
            </article>
          );
        })}
      </div>
    </section>
  );
}
