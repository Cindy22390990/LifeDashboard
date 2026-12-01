import { Link } from 'react-router-dom';

const mockTransactions = [
  { id: 'salary', title: '薪資入帳', category: '收入', amount: '+45,000', tone: 'income' },
  { id: 'groceries', title: '超市採買', category: '購物', amount: '-1,280', tone: 'expense' },
  { id: 'transfer', title: '轉帳至儲蓄', category: '轉帳', amount: '-5,000', tone: 'transfer' },
  { id: 'dinner', title: '晚餐', category: '餐飲', amount: '-680', tone: 'expense' },
] as const;

export function DashboardRecentTransactions() {
  return (
    <section className="v4-dashboard-section" aria-labelledby="v4-dashboard-recent-title">
      <div className="v4-dashboard-section__heading">
        <div>
          <p>最近活動</p>
          <h2 id="v4-dashboard-recent-title">最近交易</h2>
        </div>
        <Link to="/dashboard-v4/transactions">查看全部</Link>
      </div>
      <div className="v4-dashboard-recent-list">
        {mockTransactions.map((transaction) => (
          <article className="v4-dashboard-recent-row" key={transaction.id}>
            <span className={`v4-dashboard-recent-row__icon is-${transaction.tone}`}>
              {transaction.tone === 'income' ? '+' : transaction.tone === 'transfer' ? '↔' : '−'}
            </span>
            <div>
              <strong>{transaction.title}</strong>
              <p>{transaction.category} · 示意資料</p>
            </div>
            <strong className={`v4-dashboard-recent-row__amount is-${transaction.tone}`}>
              {transaction.amount}
            </strong>
          </article>
        ))}
      </div>
    </section>
  );
}
