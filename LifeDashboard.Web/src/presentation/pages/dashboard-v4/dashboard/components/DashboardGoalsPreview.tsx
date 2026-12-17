import { Link } from 'react-router-dom';
import './DashboardGoalsPreview.css';
import './DashboardShared.css';

export interface DashboardGoalPreviewItem {
  id: number;
  name: string;
  progress: number;
}

export type DashboardGoalsPreviewStatus = 'loading' | 'error' | 'empty' | 'success';

interface DashboardGoalsPreviewProps {
  goals: DashboardGoalPreviewItem[];
  status: DashboardGoalsPreviewStatus;
  errorMessage: string;
}

export function DashboardGoalsPreview({
  goals,
  status,
  errorMessage,
}: DashboardGoalsPreviewProps) {

  return (
    <section className="v4-dashboard-section" aria-labelledby="v4-dashboard-goals-title">
      <div className="v4-dashboard-section__heading">
        <div>
          <p>目標進度</p>
          <h2 id="v4-dashboard-goals-title">目標預覽</h2>
        </div>
        <Link to="/dashboard-v4/goals">查看全部</Link>
      </div>
      {status === 'loading' ? (
        <p className="v4-dashboard-loading" role="status">載入中</p>
      ) : status === 'error' ? (
        <p className="v4-dashboard-loading" role="alert">
          {errorMessage}
        </p>
      ) : status === 'empty' ? (
        <p className="v4-dashboard-loading" role="status">尚未建立目標</p>
      ) : (
        <div className="v4-dashboard-goal-list">
          {goals.map((goal) => (
            <article key={goal.id}>
              <div>
                <strong>{goal.name}</strong>
                <span>{goal.progress}%</span>
              </div>
              <div
                aria-label={`${goal.name} 目標進度`}
                aria-valuemax={100}
                aria-valuemin={0}
                aria-valuenow={goal.progress}
                className="v4-dashboard-progress"
                role="progressbar"
              >
                <span style={{ width: `${goal.progress}%` }} />
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
