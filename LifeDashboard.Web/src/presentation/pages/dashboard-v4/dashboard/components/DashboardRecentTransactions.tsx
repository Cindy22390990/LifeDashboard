import { Link } from 'react-router-dom';
import './DashboardRecentTransactions.css';
import './DashboardShared.css';

export interface DashboardRecentTransactionViewModel {
  id: string;
  title: string;
  tone: 'income' | 'expense' | 'transfer';
  icon: string;
  categoryLabel: string;
  accountLabel: string;
  dateTime: string;
  dateDisplay: string;
  amountDisplay: string;
}

export type DashboardRecentTransactionsStatus =
  | 'loading'
  | 'error'
  | 'empty'
  | 'success';

interface DashboardRecentTransactionsProps {
  transactions: DashboardRecentTransactionViewModel[];
  status: DashboardRecentTransactionsStatus;
  errorMessage: string;
}

export function DashboardRecentTransactions({
  transactions,
  status,
  errorMessage,
}: DashboardRecentTransactionsProps) {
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
        {status === 'loading' ? (
          <p className="v4-dashboard-loading" role="status">正在載入最近交易…</p>
        ) : status === 'error' ? (
          <p className="v4-dashboard-loading" role="alert">
            {errorMessage}
          </p>
        ) : status === 'empty' ? (
          <p className="v4-dashboard-loading" role="status">尚無交易紀錄。</p>
        ) : (
          transactions.map((transaction) => (
            <article className="v4-dashboard-recent-row" key={transaction.id}>
              <span className={`v4-dashboard-recent-row__icon is-${transaction.tone}`}>
                {transaction.icon}
              </span>
              <div>
                <strong>{transaction.title}</strong>
                <p>
                  {transaction.categoryLabel}
                  {' · '}
                  {transaction.accountLabel}
                  {' · '}
                  <time dateTime={transaction.dateTime}>
                    {transaction.dateDisplay}
                  </time>
                </p>
              </div>
              <strong className={`v4-dashboard-recent-row__amount is-${transaction.tone}`}>
                {transaction.amountDisplay}
              </strong>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
