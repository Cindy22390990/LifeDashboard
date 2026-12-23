import { useTranslation } from 'react-i18next';
import type { CalendarDaySummaryViewModel } from '../../../../../application/dashboard/models/DashboardViewModel';
import type { FixedCommitmentSummaryItemDto } from '../../../../../api/dashboard-v4/dto/fixedCommitmentsReadDto';
import { formatDate } from '../../../../../i18n/formatters';
import type { HomeCalendarDay } from '../utils/homeCalendar';

interface HomeCalendarProps {
  days: HomeCalendarDay[];
  daysByDate: Readonly<Record<string, CalendarDaySummaryViewModel>>;
  fixedByDate: Readonly<Record<string, FixedCommitmentSummaryItemDto[]>>;
  selectedDate: string;
  today: string;
  isTodayOverspent: boolean;
  isMobile: boolean;
  isMonthExpanded: boolean;
  hasError: boolean;
  onRetry: () => void;
  onSelectDate: (date: string) => void;
  onNavigateMonth: (offset: number) => void;
  onToggleMonth: () => void;
}

export function HomeCalendar({
  days,
  daysByDate,
  fixedByDate,
  selectedDate,
  today,
  isTodayOverspent,
  isMobile,
  isMonthExpanded,
  hasError,
  onRetry,
  onSelectDate,
  onNavigateMonth,
  onToggleMonth,
}: HomeCalendarProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage ?? i18n.language;
  const netFormatter = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 0,
    signDisplay: 'exceptZero',
  });
  const monthLabel = formatDate(selectedDate, locale, {
    year: 'numeric',
    month: 'long',
  });

  return (
    <section className="home-card home-calendar" aria-label={t('calendar.title')}>
      <div className="home-calendar__heading">
        <div className="home-calendar__navigation">
          <button
            aria-label={t('calendar.previousMonth')}
            onClick={() => onNavigateMonth(-1)}
            type="button"
          >
            ‹
          </button>
          {isMobile ? (
            <button
              aria-expanded={isMonthExpanded}
              aria-label={`${monthLabel}，${t(
                isMonthExpanded ? 'calendar.collapseMonth' : 'calendar.expandMonth',
              )}`}
              className="home-calendar__month"
              onClick={onToggleMonth}
              type="button"
            >
              {monthLabel} <span aria-hidden="true">{isMonthExpanded ? '⌃' : '⌄'}</span>
            </button>
          ) : (
            <strong className="home-calendar__month">{monthLabel}</strong>
          )}
          <button
            aria-label={t('calendar.nextMonth')}
            onClick={() => onNavigateMonth(1)}
            type="button"
          >
            ›
          </button>
        </div>
        <ul className="home-calendar__legend" aria-hidden="true">
          <li><i className="home-dot is-income" />{t('calendar.income')}</li>
          <li><i className="home-dot is-expense" />{t('calendar.expense')}</li>
          <li><i className="home-dot is-transfer" />{t('transactions.types.transfer')}</li>
          <li><i className="home-dot is-fixed" />{t('home.fixed')}</li>
        </ul>
      </div>

      {hasError && (
        <p className="home-inline-error" role="alert">
          {t('calendar.loadError')}
          <button onClick={onRetry} type="button">{t('common.retry')}</button>
        </p>
      )}

      <div className="home-calendar__weekdays" aria-hidden="true">
        {days.slice(0, 7).map(({ date }) => (
          <span key={date}>{formatDate(date, locale, { weekday: 'short' })}</span>
        ))}
      </div>
      <div className="home-calendar__days">
        {days.map(({ date, isCurrentMonth }) => {
          const summary = daysByDate[date];
          const hasIncome = (summary?.totalIncome ?? 0) > 0;
          const hasExpense = (summary?.totalExpense ?? 0) > 0;
          const hasTransfer = summary?.hasTransfer ?? false;
          const hasFixed = (fixedByDate[date]?.length ?? 0) > 0;
          const isOverspent = date === today && isTodayOverspent;
          const activity = [
            hasIncome && t('calendar.markers.income'),
            hasExpense && t('calendar.markers.expense'),
            isOverspent && t('home.overspent'),
            hasTransfer && t('calendar.markers.transfer'),
            hasFixed && t('home.fixed'),
          ].filter(Boolean).join('、') || t('calendar.markers.none');

          return (
            <button
              aria-current={date === today ? 'date' : undefined}
              aria-label={t('calendar.dayAriaLabel', {
                date: formatDate(date, locale, { dateStyle: 'full' }),
                activity,
              })}
              aria-pressed={date === selectedDate}
              className={[
                'home-day',
                date === selectedDate ? 'is-selected' : '',
                date === today ? 'is-today' : '',
                isCurrentMonth ? '' : 'is-outside',
              ].filter(Boolean).join(' ')}
              data-date={date}
              key={date}
              onClick={() => onSelectDate(date)}
              type="button"
            >
              <span className="home-day__number">{Number(date.slice(-2))}</span>
              <span className="home-day__dots" aria-hidden="true">
                {hasIncome && <i className="home-dot is-income" />}
                {(hasExpense || isOverspent) && (
                  <i className={`home-dot ${isOverspent ? 'is-overspent' : 'is-expense'}`} />
                )}
                {hasTransfer && <i className="home-dot is-transfer" />}
                {hasFixed && <i className="home-dot is-fixed" />}
              </span>
              {!isMobile && (
                <span className="home-day__net" aria-hidden="true">
                  {hasIncome || hasExpense
                    ? netFormatter.format(summary.totalIncome - summary.totalExpense)
                    : ''}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
}
