interface TransactionsHeaderProps {
  dateLabel: string;
  onBack: () => void;
}

export function TransactionsHeader({
  dateLabel,
  onBack,
}: TransactionsHeaderProps) {
  return (
    <header className="transactions-header">
      <div className="transactions-header__top">
        <button
          aria-label="返回 Dashboard"
          className="transactions-header__back"
          onClick={onBack}
          type="button"
        >
          <span aria-hidden="true">←</span>
        </button>
        <div className="transactions-header__title">
          <h1>交易明細</h1>
        </div>
        <span className="transactions-header__date">{dateLabel}</span>
        <span aria-hidden="true" className="transactions-header__avatar">
          C
        </span>
      </div>
    </header>
  );
}
