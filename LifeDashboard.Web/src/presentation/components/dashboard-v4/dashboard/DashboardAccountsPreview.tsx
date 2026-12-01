import { Link } from 'react-router-dom';

const accounts = [
  { name: '華南銀行', type: 'Cashflow', balance: 'NT$ 42,821' },
  { name: '國泰', type: 'Cashflow', balance: 'NT$ 10,800' },
  { name: '緊急預備金', type: 'Saving', balance: 'NT$ 10,100' },
] as const;

export function DashboardAccountsPreview() {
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
        {accounts.map((account) => (
          <article className="v4-dashboard-account-row" key={account.name}>
            <span aria-hidden="true">▣</span>
            <div>
              <strong>{account.name}</strong>
              <p>{account.type}</p>
            </div>
            <strong>{account.balance}</strong>
          </article>
        ))}
      </div>
    </section>
  );
}
