import { Link } from 'react-router-dom';

export function DashboardBudgetPreview() {
  return (
    <section className="v4-dashboard-section" aria-labelledby="v4-dashboard-budget-title">
      <div className="v4-dashboard-section__heading">
        <div>
          <p>本月預算</p>
          <h2 id="v4-dashboard-budget-title">預算預覽</h2>
        </div>
        <Link to="/dashboard-v4/budget">查看預算</Link>
      </div>
      <div className="v4-dashboard-budget">
        <div>
          <span>剩餘可用</span>
          <strong>NT$ 8,450</strong>
        </div>
        <div>
          <span>今日建議可花</span>
          <strong>NT$ 650</strong>
        </div>
        <div className="v4-dashboard-progress" aria-label="預算使用 58%">
          <span style={{ width: '58%' }} />
        </div>
        <p>示意資料 · 尚未連接 Budget API</p>
      </div>
    </section>
  );
}
