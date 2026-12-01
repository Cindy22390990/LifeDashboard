import { formatSensitiveMoney } from '../../../../i18n/formatters';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';

interface DashboardSummaryCardsProps {
  totalAssets?: number;
  monthlyIncome?: number;
  monthlyExpense?: number;
  remainingBudget?: number;
}

export function DashboardSummaryCards({
  totalAssets = 63721,
  monthlyIncome = 45000,
  monthlyExpense = 12450,
  remainingBudget = 8450,
}: DashboardSummaryCardsProps) {
  const isAmountHidden = usePrivacyDisplayStore((state) => state.isAmountHidden);
  const cards = [
    { label: '總資產', value: totalAssets, tone: 'primary' },
    { label: '本月收入', value: monthlyIncome, tone: 'income' },
    { label: '本月支出', value: monthlyExpense, tone: 'expense' },
    { label: '剩餘預算', value: remainingBudget, tone: 'budget' },
  ];

  return (
    <section className="v4-dashboard-summary-cards" aria-label="財務摘要">
      {cards.map((card) => (
        <article className={`v4-dashboard-summary-card is-${card.tone}`} key={card.label}>
          <p>{card.label}</p>
          <strong>{formatSensitiveMoney(card.value, 'zh-TW', isAmountHidden)}</strong>
        </article>
      ))}
    </section>
  );
}
