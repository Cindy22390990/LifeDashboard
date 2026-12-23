import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { CalendarDayDetailViewModel } from '../../../../../application/dashboard/models/DashboardViewModel';
import type { FixedCommitmentSummaryItemDto } from '../../../../../api/dashboard-v4/dto/fixedCommitmentsReadDto';
import { formatDate, formatCurrency } from '../../../../../i18n/formatters';

const MAX_TRANSACTIONS = 3;

interface HomeDayPanelProps {
  date: string;
  isToday: boolean;
  detail: CalendarDayDetailViewModel | undefined;
  fixedCommitments: readonly FixedCommitmentSummaryItemDto[];
  hasError: boolean;
  onRetry: () => void;
  onAdd: () => void;
  onTransfer: () => void;
}

export function HomeDayPanel({
  date,
  isToday,
  detail,
  fixedCommitments,
  hasError,
  onRetry,
  onAdd,
  onTransfer,
}: HomeDayPanelProps) {
  const { t, i18n } = useTranslation();
  const locale = i18n.resolvedLanguage ?? i18n.language;
  const money = (amount: number, amountSign?: 'positive' | 'negative') =>
    formatCurrency(
      amount,
      locale,
      // 0 元不帶負號，避免顯示 -$0.00。
      amount === 0 ? {} : { amountSign },
    );

  return (
    <section className="home-card home-day-panel" aria-labelledby="home-day-title">
      <h2 id="home-day-title">
        {formatDate(date, locale, { month: 'long', day: 'numeric' })}
        {isToday && <small>{t('dashboard.hero.today')}</small>}
      </h2>

      {hasError ? (
        <p className="home-inline-error" role="alert">
          {t('calendar.loadError')}
          <button onClick={onRetry} type="button">{t('common.retry')}</button>
        </p>
      ) : !detail ? (
        <p className="home-day-panel__empty" role="status">{t('calendar.dayLoading')}</p>
      ) : (
        <>
          <p className="home-day-panel__totals">
            <span>{t('calendar.expense')} {money(detail.totalExpense, 'negative')}</span>
            <span>{t('calendar.income')} {money(detail.totalIncome, 'positive')}</span>
          </p>
          {detail.transactions.length === 0 ? (
            <p className="home-day-panel__empty">{t('calendar.empty')}</p>
          ) : (
            <ul className="home-day-panel__list">
              {detail.transactions.slice(0, MAX_TRANSACTIONS).map((transaction) => {
                const type = transaction.transactionType;
                return (
                  <li key={transaction.id}>
                    <span className={`home-day-panel__icon is-${type}`} aria-hidden="true">
                      {type === 'income' ? '↗' : type === 'expense' ? '↘' : '⇄'}
                    </span>
                    <span className="home-day-panel__name">
                      <strong>{transaction.title || t(transaction.categoryKey)}</strong>
                      <small>{transaction.accountName}</small>
                    </span>
                    <span className={`home-day-panel__amount is-${type}`}>
                      {money(
                        transaction.amount,
                        type === 'income'
                          ? 'positive'
                          : type === 'expense'
                            ? 'negative'
                            : undefined,
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </>
      )}

      {fixedCommitments.length > 0 && (
        <ul className="home-day-panel__fixed" aria-label={t('home.fixed')}>
          {fixedCommitments.map((item) => (
            <li key={item.id}>
              <span><i className="home-dot is-fixed" aria-hidden="true" />{item.name}</span>
              <span>{money(item.amount)}</span>
            </li>
          ))}
        </ul>
      )}

      <Link className="home-link" to="/dashboard-v4/transactions">
        {t('common.viewAll')} ›
      </Link>
      <div className="home-day-panel__actions">
        <button className="home-button is-primary" onClick={onAdd} type="button">
          + {t('home.quickAdd')}
        </button>
        <button className="home-button" onClick={onTransfer} type="button">
          ⇄ {t('transactions.types.transfer')}
        </button>
      </div>
    </section>
  );
}
