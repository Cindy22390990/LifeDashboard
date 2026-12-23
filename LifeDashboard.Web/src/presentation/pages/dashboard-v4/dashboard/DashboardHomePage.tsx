import { useLayoutEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { CreateTransactionType } from '../../../../api/dashboard-v4/dto/transactionDto';
import {
  useDashboardCalendarDayQuery,
  useDashboardCalendarMonthQuery,
} from '../../../../hooks/dashboardV4/useDashboardCalendarQueries';
import { useDashboardHomeQuery } from '../../../../hooks/dashboardV4/useDashboardHomeQuery';
import { useDashboardSummaryQuery } from '../../../../hooks/dashboardV4/useDashboardSummaryQuery';
import { useFixedCommitmentSummaryQuery } from '../../../../hooks/dashboardV4/useFixedCommitmentSummaryQuery';
import { useDisplayName } from '../../../../hooks/dashboardV4/useProfile';
import { formatCurrency, formatDate, formatSensitiveMoney } from '../../../../i18n/formatters';
import { TransactionBottomSheet } from '../../../components/dashboard-v4/common/TransactionBottomSheet';
import { useMobileViewport } from '../../../hooks/useMobileViewport';
import type { DashboardShellOutletContext } from '../../../layouts/DashboardShell';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';
import { HomeCalendar } from './components/HomeCalendar';
import { HomeDayPanel } from './components/HomeDayPanel';
import {
  getDateInShiftedMonth,
  getMonthDays,
  getWeekDays,
  groupFixedCommitmentsByDate,
  toDateKey,
  toMonthKey,
} from './utils/homeCalendar';
import './DashboardHomePage.css';

export default function DashboardHomePage() {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage ?? i18n.language;
  const isMobile = useMobileViewport();
  const displayName = useDisplayName();
  const isAmountHidden = usePrivacyDisplayStore((state) => state.isAmountHidden);
  const toggleVisibility = usePrivacyDisplayStore((state) => state.toggleVisibility);
  const setBusinessDate =
    useOutletContext<DashboardShellOutletContext | null>()?.setBusinessDate;

  const [pickedDate, setPickedDate] = useState<string | null>(null);
  const [isMonthExpanded, setIsMonthExpanded] = useState(false);
  const [sheetType, setSheetType] = useState<CreateTransactionType | null>(null);

  const homeQuery = useDashboardHomeQuery();
  const summaryQuery = useDashboardSummaryQuery();
  const home = homeQuery.data;
  const today = home?.businessDate.isoDate ?? toDateKey(new Date());
  const selectedDate = pickedDate ?? today;
  const selectedMonth = toMonthKey(selectedDate);

  const days = isMobile && !isMonthExpanded
    ? getWeekDays(selectedDate)
    : getMonthDays(selectedMonth);
  // 手機週檢視可能跨月，另一個月的標記也要載入；沒跨月時與主查詢同 key，不會多打 API。
  const adjacentMonth = isMobile && !isMonthExpanded
    ? toMonthKey(days.find((day) => !day.isCurrentMonth)?.date ?? selectedDate)
    : selectedMonth;

  const monthQuery = useDashboardCalendarMonthQuery(selectedMonth);
  const adjacentMonthQuery = useDashboardCalendarMonthQuery(adjacentMonth);
  const dayQuery = useDashboardCalendarDayQuery(selectedDate);
  const fixedQuery = useFixedCommitmentSummaryQuery(selectedMonth);
  const adjacentFixedQuery = useFixedCommitmentSummaryQuery(adjacentMonth);

  const daysByDate = {
    ...adjacentMonthQuery.data?.daysByDate,
    ...monthQuery.data?.daysByDate,
  };
  const fixedByDate = {
    ...groupFixedCommitmentsByDate(adjacentMonth, adjacentFixedQuery.data?.items ?? []),
    ...groupFixedCommitmentsByDate(selectedMonth, fixedQuery.data?.items ?? []),
  };
  const isOverspent = home !== undefined && home.dailyRemaining < 0;
  const money = (amount: number | undefined) => amount === undefined
    ? '—'
    : formatCurrency(amount, locale);

  useLayoutEffect(() => {
    setBusinessDate?.(today);
  }, [setBusinessDate, today]);

  return (
    <main className="home-page">
      <header className="home-page__header">
        <h1>
          <span>
            {formatDate(today, locale, {
              month: 'long',
              day: 'numeric',
              weekday: 'long',
            })}
          </span>
          {' · '}
          {t('dashboard.greeting', { name: displayName })}
        </h1>
        <button
          aria-label={t(isAmountHidden ? 'privacy.showAmounts' : 'privacy.hideAmounts')}
          aria-pressed={isAmountHidden}
          className="home-page__privacy"
          onClick={toggleVisibility}
          type="button"
        >
          <svg aria-hidden="true" fill="none" viewBox="0 0 24 24">
            <path
              d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"
              stroke="currentColor"
              strokeWidth="1.8"
            />
            <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
            {isAmountHidden && (
              <path d="m4 4 16 16" stroke="currentColor" strokeWidth="1.8" />
            )}
          </svg>
        </button>
      </header>

      {(homeQuery.isError || summaryQuery.isError) && (
        <p className="home-inline-error" role="alert">
          {t('dashboard.loadError')}
          <button
            onClick={() => {
              if (homeQuery.isError) void homeQuery.refetch();
              if (summaryQuery.isError) void summaryQuery.refetch();
            }}
            type="button"
          >
            {t('common.retry')}
          </button>
        </p>
      )}

      <div className="home-page__stats">
        <section className={`home-card home-stat is-primary${isOverspent ? ' is-overspent' : ''}`}>
          <h2>{t(isOverspent ? 'home.overspent' : 'home.safeToSpend')}</h2>
          <strong>{money(home && Math.abs(home.dailyRemaining))}</strong>
          <p>{t('dashboard.hero.spentToday')} {money(home?.dailySpent)}</p>
        </section>
        <section className="home-card home-stat">
          <h2>{t('dashboard.hero.totalAssets')}</h2>
          <strong>
            {summaryQuery.data
              ? formatSensitiveMoney(summaryQuery.data.totalAssets, locale, isAmountHidden)
              : '—'}
          </strong>
          <Link className="home-link" to="/dashboard-v4/accounts">
            {t('home.viewDetails')} ›
          </Link>
        </section>
      </div>

      <div className="home-page__activity">
        <HomeCalendar
          days={days}
          daysByDate={daysByDate}
          fixedByDate={fixedByDate}
          hasError={monthQuery.isError || fixedQuery.isError}
          isMobile={isMobile}
          isMonthExpanded={isMonthExpanded}
          isTodayOverspent={isOverspent}
          onNavigateMonth={(offset) =>
            setPickedDate(getDateInShiftedMonth(selectedDate, offset, today))}
          onRetry={() => {
            if (monthQuery.isError) void monthQuery.refetch();
            if (fixedQuery.isError) void fixedQuery.refetch();
          }}
          onSelectDate={setPickedDate}
          onToggleMonth={() => setIsMonthExpanded((expanded) => !expanded)}
          selectedDate={selectedDate}
          today={today}
        />
        <HomeDayPanel
          date={selectedDate}
          detail={dayQuery.data}
          fixedCommitments={fixedByDate[selectedDate] ?? []}
          hasError={dayQuery.isError}
          isToday={selectedDate === today}
          onAdd={() => setSheetType('Expense')}
          onRetry={() => void dayQuery.refetch()}
          onTransfer={() => setSheetType('Transfer')}
        />
      </div>

      <button
        aria-label={t('home.quickAdd')}
        className="home-page__fab"
        onClick={() => setSheetType('Expense')}
        type="button"
      >
        +
      </button>

      {sheetType && (
        <TransactionBottomSheet
          // 交易不可為未來日期：選到未來的日子時改帶今天。
          defaultDate={selectedDate > today ? today : selectedDate}
          defaultType={sheetType}
          onClose={() => setSheetType(null)}
        />
      )}
    </main>
  );
}
