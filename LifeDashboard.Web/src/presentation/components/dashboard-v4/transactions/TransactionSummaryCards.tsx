import { formatSensitiveMoney } from '../../../../i18n/formatters';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';
import type { TransactionSummaryViewModel } from '../../../pages/dashboard-v4/transactions/types';

interface TransactionSummaryCardsProps {
  summary: TransactionSummaryViewModel;
}

export function TransactionSummaryCards({
  summary,
}: TransactionSummaryCardsProps) {
  const isAmountHidden = usePrivacyDisplayStore((state) => state.isAmountHidden);

  return (
    <section className="transaction-summary-cards" aria-label="收支摘要">
      <article className="transaction-summary-card is-income">
        <p>本月收入</p>
        <strong>{formatSensitiveMoney(summary.income, 'zh-TW', isAmountHidden)}</strong>
      </article>
      <article className="transaction-summary-card is-expense">
        <p>本月支出</p>
        <strong>{formatSensitiveMoney(summary.expense, 'zh-TW', isAmountHidden)}</strong>
      </article>
      <article className="transaction-summary-card is-net">
        <p>淨收支</p>
        <strong>{formatSensitiveMoney(summary.net, 'zh-TW', isAmountHidden)}</strong>
      </article>
    </section>
  );
}
