import { Link } from 'react-router-dom';
import { formatSensitiveMoney } from '../../../../i18n/formatters';
import { useAccountsReadQuery } from '../../../../hooks/dashboardV4/useAccountsReadQuery';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';

export function DashboardAccountsPreview() {
  const accountsQuery = useAccountsReadQuery();
  const isAmountHidden = usePrivacyDisplayStore((state) => state.isAmountHidden);
  const accounts = accountsQuery.data?.items.slice(0, 3) ?? [];
  const accountTypeLabel = (accountType: string) => {
    switch (accountType) {
      case 'cashflow':
        return '現金流';
      case 'saving':
        return '儲蓄';
      case 'invest':
        return '投資';
      default:
        return '未知';
    }
  };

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
        {accountsQuery.isLoading ? (
          <p className="v4-dashboard-loading" role="status">正在載入帳戶…</p>
        ) : accountsQuery.isError ? (
          <p className="v4-dashboard-loading" role="alert">
            {accountsQuery.error instanceof Error
              ? accountsQuery.error.message
              : '無法載入帳戶資料。'}
          </p>
        ) : accounts.length === 0 ? (
          <p className="v4-dashboard-loading" role="status">尚未建立帳戶。</p>
        ) : accounts.map((account) => (
          <article className="v4-dashboard-account-row" key={account.id}>
            <span aria-hidden="true">▣</span>
            <div>
              <strong>{account.name}</strong>
              <p>{accountTypeLabel(account.accountType)}</p>
            </div>
            <strong>
              {formatSensitiveMoney(account.balance, 'zh-TW', isAmountHidden)}
            </strong>
          </article>
        ))}
      </div>
    </section>
  );
}
