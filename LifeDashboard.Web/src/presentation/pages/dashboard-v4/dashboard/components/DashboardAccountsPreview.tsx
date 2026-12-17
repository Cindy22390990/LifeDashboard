import { Link } from 'react-router-dom';
import './DashboardAccountsPreview.css';
import './DashboardShared.css';

export interface DashboardAccountsPreviewItem {
  id: string;
  name: string;
  accountTypeLabel: string;
  balanceDisplay: string;
}

export interface DashboardAccountsPreviewProps {
  accounts: DashboardAccountsPreviewItem[];
  loading: boolean;
  error: boolean;
  empty: boolean;
  errorMessage: string;
}

export function DashboardAccountsPreview({
  accounts,
  loading,
  error,
  empty,
  errorMessage,
}: DashboardAccountsPreviewProps) {
  return (
    <section className="v4-dashboard-section" aria-labelledby="v4-dashboard-accounts-title">
      <div className="v4-dashboard-section__heading">
        <div>
          <p>資產分布</p>
          <h2 id="v4-dashboard-accounts-title">帳戶</h2>
        </div>
        <Link to="/dashboard-v4/accounts">管理</Link>
      </div>
      <div className="v4-dashboard-account-list">
        {loading ? (
          <p className="v4-dashboard-loading" role="status">正在載入帳戶…</p>
        ) : error ? (
          <p className="v4-dashboard-loading" role="alert">{errorMessage}</p>
        ) : empty ? (
          <p className="v4-dashboard-loading" role="status">尚未建立帳戶。</p>
        ) : accounts.map((account) => (
          <article className="v4-dashboard-account-row" key={account.id}>
            <span aria-hidden="true">▣</span>
            <div>
              <strong>{account.name}</strong>
              <p>{account.accountTypeLabel}</p>
            </div>
            <strong>{account.balanceDisplay}</strong>
          </article>
        ))}
      </div>
    </section>
  );
}
