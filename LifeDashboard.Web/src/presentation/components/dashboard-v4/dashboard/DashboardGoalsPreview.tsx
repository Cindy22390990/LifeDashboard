import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useGoalStore } from '../../../../application/stores/goalStore';

export function DashboardGoalsPreview() {
  const goals = useGoalStore((state) => state.goals);
  const isLoading = useGoalStore((state) => state.isLoading);
  const error = useGoalStore((state) => state.error);
  const fetchGoals = useGoalStore((state) => state.fetchGoals);

  useEffect(() => {
    void fetchGoals().catch(() => {
      // The store records the error rendered below.
    });
  }, [fetchGoals]);

  const getProgress = (currentAmount: number, targetAmount: number) => {
    if (targetAmount <= 0) {
      return 0;
    }

    return Math.min(100, Math.max(0, (currentAmount / targetAmount) * 100));
  };

  return (
    <section className="v4-dashboard-section" aria-labelledby="v4-dashboard-goals-title">
      <div className="v4-dashboard-section__heading">
        <div>
          <p>目標進度</p>
          <h2 id="v4-dashboard-goals-title">目標預覽</h2>
        </div>
        <Link to="/dashboard-v4/goals">查看全部</Link>
      </div>
      {isLoading ? (
        <p className="v4-dashboard-loading" role="status">載入中</p>
      ) : error ? (
        <p className="v4-dashboard-loading" role="alert">無法載入目標：{error}</p>
      ) : goals.length === 0 ? (
        <p className="v4-dashboard-loading" role="status">尚未建立目標</p>
      ) : (
        <div className="v4-dashboard-goal-list">
          {goals.slice(0, 2).map((goal) => {
            const progress = Math.round(
              getProgress(goal.currentAmount, goal.targetAmount),
            );
            return (
              <article key={goal.id}>
                <div>
                  <strong>{goal.name}</strong>
                  <span>{progress}%</span>
                </div>
                <div
                  aria-label={`${goal.name} 目標進度`}
                  aria-valuemax={100}
                  aria-valuemin={0}
                  aria-valuenow={progress}
                  className="v4-dashboard-progress"
                  role="progressbar"
                >
                  <span style={{ width: `${progress}%` }} />
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
