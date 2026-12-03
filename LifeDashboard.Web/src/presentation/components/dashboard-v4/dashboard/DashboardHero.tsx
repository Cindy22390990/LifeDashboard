import { useTranslation } from 'react-i18next';
import { formatDate, formatSensitiveMoney } from '../../../../i18n/formatters';
import { Link } from 'react-router-dom';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';

interface DashboardHeroProps {
  dateLabel?: string;
  remaining?: number;
  spentToday?: number;
  dailyLimit?: number;
}

export function DashboardHero({
  dateLabel,
  remaining,
  spentToday,
  dailyLimit,
}: DashboardHeroProps) {
  const { i18n } = useTranslation();
  const locale = i18n.resolvedLanguage ?? i18n.language;
  const isAmountHidden = usePrivacyDisplayStore((state) => state.isAmountHidden);
  const toggleVisibility = usePrivacyDisplayStore((state) => state.toggleVisibility);

  return (
    <section className="v4-dashboard-hero" aria-labelledby="v4-dashboard-hero-title">
      <div>
        <p className="v4-dashboard-hero__eyebrow">
          {dateLabel ? (
            <time dateTime={dateLabel}>
              {formatDate(dateLabel, locale, {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </time>
          ) : '—'}
        </p>
        <h2 id="v4-dashboard-hero-title">今日可以再花</h2>
        <strong className="v4-dashboard-hero__remaining">
          {remaining === undefined
            ? '—'
            : formatSensitiveMoney(remaining, 'zh-TW', isAmountHidden)}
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
        <Link to="/dashboard-v4/transactions">前往交易</Link>
      </div>
      <dl className="v4-dashboard-hero__metrics">
        <div>
          <dt>今日已花</dt>
          <dd>
            {spentToday === undefined
              ? '—'
              : formatSensitiveMoney(spentToday, 'zh-TW', isAmountHidden)}
          </dd>
        </div>
        <div>
          <dt>今日上限</dt>
          <dd>
            {dailyLimit === undefined
              ? '—'
              : formatSensitiveMoney(dailyLimit, 'zh-TW', isAmountHidden)}
          </dd>
        </div>
      </dl>
    </section>
  );
}
