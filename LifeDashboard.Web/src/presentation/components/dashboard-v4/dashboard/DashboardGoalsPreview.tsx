import { Link } from 'react-router-dom';

const goals = [
  { name: '日本旅遊基金', current: 32500, target: 50000 },
  { name: '緊急預備金', current: 45000, target: 100000 },
] as const;

export function DashboardGoalsPreview() {
  return (
    <section className="v4-dashboard-section" aria-labelledby="v4-dashboard-goals-title">
      <div className="v4-dashboard-section__heading">
        <div>
          <p>目標進度</p>
          <h2 id="v4-dashboard-goals-title">目標預覽</h2>
        </div>
        <Link to="/dashboard-v4/goals">查看全部</Link>
      </div>
      <div className="v4-dashboard-goal-list">
        {goals.map((goal) => {
          const progress = Math.round((goal.current / goal.target) * 100);
          return (
            <article key={goal.name}>
              <div>
                <strong>{goal.name}</strong>
                <span>{progress}%</span>
              </div>
              <div className="v4-dashboard-progress" aria-label={`${goal.name} ${progress}%`}>
                <span style={{ width: `${progress}%` }} />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
