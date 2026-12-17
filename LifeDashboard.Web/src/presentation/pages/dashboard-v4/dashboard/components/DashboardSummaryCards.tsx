import './DashboardSummaryCards.css';

export interface DashboardSummaryCardViewModel {
  label: string;
  value: string;
  tone: 'primary' | 'income' | 'expense' | 'budget';
}

interface DashboardSummaryCardsProps {
  cards: DashboardSummaryCardViewModel[];
}

export function DashboardSummaryCards({ cards }: DashboardSummaryCardsProps) {
  return (
    <section className="v4-dashboard-summary-cards" aria-label="財務摘要">
      {cards.map((card) => (
        <article className={`v4-dashboard-summary-card is-${card.tone}`} key={card.label}>
          <p>{card.label}</p>
          <strong>{card.value}</strong>
        </article>
      ))}
    </section>
  );
}
