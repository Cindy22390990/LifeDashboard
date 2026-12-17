import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import './DashboardHero.css';

interface DashboardHeroProps {
  dateLabel: ReactNode;
  remainingLabel: string;
  spentTodayLabel: string;
  dailyLimitLabel: string;
  isPrivacyMode: boolean;
  onTogglePrivacy: () => void;
}

export function DashboardHero({
  dateLabel,
  remainingLabel,
  spentTodayLabel,
  dailyLimitLabel,
  isPrivacyMode,
  onTogglePrivacy,
}: DashboardHeroProps) {
  return (
    <section className="v4-dashboard-hero" aria-labelledby="v4-dashboard-hero-title">
      <div>
        <p className="v4-dashboard-hero__eyebrow">
          {dateLabel}
        </p>
        <h2 id="v4-dashboard-hero-title">今日可以再花</h2>
        <strong className="v4-dashboard-hero__remaining">
          {remainingLabel}
        </strong>
      </div>
      <div className="v4-dashboard-hero__actions">
        <button
          aria-label={isPrivacyMode ? '顯示金額' : '隱藏金額'}
          aria-pressed={isPrivacyMode}
          type="button"
          onClick={onTogglePrivacy}
        >
          {isPrivacyMode ? '顯示金額' : '隱藏金額'}
        </button>
        <Link to="/dashboard-v4/transactions">前往交易</Link>
      </div>
      <dl className="v4-dashboard-hero__metrics">
        <div>
          <dt>今日已花</dt>
          <dd>{spentTodayLabel}</dd>
        </div>
        <div>
          <dt>今日上限</dt>
          <dd>{dailyLimitLabel}</dd>
        </div>
      </dl>
    </section>
  );
}
