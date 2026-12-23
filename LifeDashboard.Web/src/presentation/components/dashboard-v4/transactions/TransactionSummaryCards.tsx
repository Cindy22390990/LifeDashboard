import { formatCurrency } from '../../../../i18n/formatters';
import type { TransactionSummaryViewModel } from '../../../pages/dashboard-v4/transactions/types';

interface TransactionSummaryCardsProps {
  summary: TransactionSummaryViewModel;
}

export function TransactionSummaryCards({
  summary,
}: TransactionSummaryCardsProps) {

  return (
    <section className="transaction-summary-cards" aria-label="收支摘要">
      <article className="transaction-summary-card is-income">
        <p>本月收入</p>
        <strong>{formatCurrency(summary.income, 'zh-TW')}</strong>
      </article>
      <article className="transaction-summary-card is-expense">
        <p>本月支出</p>
        <strong>{formatCurrency(summary.expense, 'zh-TW')}</strong>
      </article>
      <article className="transaction-summary-card is-net">
        <p>淨收支</p>
        <strong>{formatCurrency(summary.net, 'zh-TW')}</strong>
      </article>
    </section>
  );
}
