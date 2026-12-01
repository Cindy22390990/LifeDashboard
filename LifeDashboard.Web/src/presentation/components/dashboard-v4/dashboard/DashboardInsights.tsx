export function DashboardInsights() {
  return (
    <section className="v4-dashboard-section" aria-labelledby="v4-dashboard-insights-title">
      <div className="v4-dashboard-section__heading">
        <div>
          <p>智慧提醒</p>
          <h2 id="v4-dashboard-insights-title">洞察區</h2>
        </div>
      </div>
      <div className="v4-dashboard-insight">
        <span aria-hidden="true">i</span>
        <div>
          <strong>本月支出尚在可控範圍</strong>
          <p>此區塊目前使用介面示意，等待 Dashboard Insight API 或規則凍結。</p>
        </div>
      </div>
    </section>
  );
}
