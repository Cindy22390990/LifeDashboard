import { Link } from 'react-router-dom';
import './DashboardBudgetPreview.css';
import './DashboardShared.css';

export interface DashboardBudgetPreviewData {
  remainingLivingBudget: string;
  dailySafeLimit: string;
  todaySpent: string;
  todayRemaining: string;
  remainingDays: number;
  usagePercentage: number;
  usagePercentageAriaValue: number;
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
            <span>剩餘生活預算</span>
            <strong>{data.remainingLivingBudget}</strong>
          </div>
          <div>
            <span>今日安全額度</span>
            <strong>{data.dailySafeLimit}</strong>
          </div>
          <div
            aria-valuemax={100}
            aria-valuemin={0}
            aria-valuenow={data.usagePercentageAriaValue}
            className="v4-dashboard-progress"
            aria-label="本期預算使用進度"
            role="progressbar"
          >
            <span style={{ width: `${data.usagePercentage}%` }} />
          </div>
          <p>
            今日已花
            {' '}
            {data.todaySpent}
            {' · 今日剩餘 '}
            {data.todayRemaining}
            {' · 本期剩餘 '}
            {data.remainingDays}
            {' 天'}
          </p>
        </div>
      ) : null}
    </section>
  );
}
