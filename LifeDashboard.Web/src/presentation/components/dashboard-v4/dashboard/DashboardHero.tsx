import { formatSensitiveMoney } from '../../../../i18n/formatters';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';

interface DashboardHeroProps {
  dateLabel?: string;
  remaining?: number;
  spentToday?: number;
  dailyLimit?: number;
}

export function DashboardHero({
  dateLabel = '2026年11月30日',
  remaining = 650,
  spentToday = 350,
  dailyLimit = 1000,
}: DashboardHeroProps) {
  const isAmountHidden = usePrivacyDisplayStore((state) => state.isAmountHidden);
  const toggleVisibility = usePrivacyDisplayStore((state) => state.toggleVisibility);

  return (
    <section className="v4-dashboard-hero" aria-labelledby="v4-dashboard-hero-title">
      <div>
        <p className="v4-dashboard-hero__eyebrow">{dateLabel}</p>
        <h1 id="v4-dashboard-hero-title">今日可以再花</h1>
        <strong className="v4-dashboard-hero__remaining">
          {formatSensitiveMoney(remaining, 'zh-TW', isAmountHidden)}
        </strong>
      </div>
      <div className="v4-dashboard-hero__actions">
        <button
          aria-label={isAmountHidden ? '顯示金額' : '隱藏金額'}
          aria-pressed={isAmountHidden}
          type="button"
          onClick={toggleVisibility}
        >
          {isAmountHidden ? '顯示金額' : '隱藏金額'}
        </button>
        <a href="/dashboard-v4/transactions">快速記帳</a>
      </div>
      <dl className="v4-dashboard-hero__metrics">
        <div>
          <dt>今日已花</dt>
          <dd>{formatSensitiveMoney(spentToday, 'zh-TW', isAmountHidden)}</dd>
        </div>
        <div>
          <dt>今日上限</dt>
          <dd>{formatSensitiveMoney(dailyLimit, 'zh-TW', isAmountHidden)}</dd>
        </div>
      </dl>
    </section>
  );
}
