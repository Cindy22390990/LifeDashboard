import { Link } from 'react-router-dom';
import './DashboardBudgetPreview.css';
import './DashboardShared.css';

export interface DashboardBudgetPreviewData {
  periodLabel: string;
  recordedIncome: string;
  fixedCommitmentTotal: string;
  periodLivingExpense: string;
  todaySpent: string;
  uncategorizedExpenseCount: number;
  goalPurchaseExpenseTotal?: string;
}

interface DashboardBudgetPreviewProps {
  data?: DashboardBudgetPreviewData;
  loading: boolean;
  error: boolean;
  errorMessage?: string;
  empty: boolean;
  onRetry?: () => void;
}

export function DashboardBudgetPreview({
  data,
  loading,
  error,
  errorMessage,
  empty,
  onRetry,
}: DashboardBudgetPreviewProps) {
  return (
    <section className="v4-dashboard-section" aria-labelledby="v4-dashboard-budget-title">
      <div className="v4-dashboard-section__heading">
        <div>
          <p>本期預算</p>
          <h2 id="v4-dashboard-budget-title">預算預覽</h2>
        </div>
        <Link to="/dashboard-v4/budget">查看預算</Link>
      </div>
      {loading ? (
        <p className="v4-dashboard-loading" role="status">載入中</p>
      ) : error ? (
        <div>
          <p className="v4-dashboard-loading" role="alert">
            無法載入預算：{errorMessage}
          </p>
          <button onClick={onRetry} type="button">
            重試
          </button>
        </div>
      ) : empty ? (
        <p className="v4-dashboard-loading" role="status">尚無可用預算資料</p>
      ) : data ? (
        <div className="v4-dashboard-budget">
          <div>
            <span>本期週期</span>
            <strong>{data.periodLabel}</strong>
          </div>
          <div>
            <span>已記錄收入</span>
            <strong>{data.recordedIncome}</strong>
          </div>
          <div>
            <span>固定支出承諾額</span>
            <strong>{data.fixedCommitmentTotal}</strong>
          </div>
          <div>
            <span>生活類已記錄支出</span>
            <strong>{data.periodLivingExpense}</strong>
          </div>
          {data.goalPurchaseExpenseTotal !== undefined && (
            <div>
              <span>Goal Purchase 已記錄支出</span>
              <strong>{data.goalPurchaseExpenseTotal}</strong>
            </div>
          )}
          <p>不含未配置的目標預留與計畫支出，不能代表可支配餘額。</p>
          <p>固定支出是本期有效記錄的承諾金額，不代表已付款。</p>
          <p>生活類支出僅計入非 Goal Purchase 且分類為 Living 的交易；未分類與 Goal Purchase 支出另列，不包含在此數字。</p>
          <p>今日生活類已記錄支出：{data.todaySpent}；未分類支出：{data.uncategorizedExpenseCount} 筆</p>
        </div>
      ) : null}
    </section>
  );
}
