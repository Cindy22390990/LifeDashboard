import { Link } from 'react-router-dom';

const actions = [
  { label: '新增交易', detail: '前往交易頁新增一筆', to: '/dashboard-v4/transactions' },
  { label: '查看帳戶', detail: '資產與帳戶餘額', to: '/dashboard-v4/accounts' },
  { label: '檢視報表', detail: '本月收支與主要支出分類', to: '/dashboard-v4/reports' },
  { label: '管理預算', detail: '查看本期生活預算', to: '/dashboard-v4/budget' },
] as const;

export function DashboardQuickActions() {
  return (
    <section className="v4-dashboard-section" aria-labelledby="v4-dashboard-actions-title">
      <div className="v4-dashboard-section__heading">
        <div>
          <p>快速入口</p>
          <h2 id="v4-dashboard-actions-title">常用操作</h2>
        </div>
      </div>
      <div className="v4-dashboard-actions">
        {actions.map((action) => (
          <Link className="v4-dashboard-action" key={action.label} to={action.to}>
            <strong>{action.label}</strong>
            <span>{action.detail}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}
