import { Link } from 'react-router-dom';
import './DashboardQuickActions.css';
import './DashboardShared.css';

export interface DashboardQuickActionViewModel {
  label: string;
  detail: string;
  to: string;
}

interface DashboardQuickActionsProps {
  actions: DashboardQuickActionViewModel[];
}

export function DashboardQuickActions({ actions }: DashboardQuickActionsProps) {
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
