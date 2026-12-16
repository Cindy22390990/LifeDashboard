import { formatSensitiveMoney } from '../../../../i18n/formatters';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';
import type { TransactionViewModel } from '../../../pages/dashboard-v4/transactions/types';

interface TransactionItemProps {
  transaction: TransactionViewModel;
  onDelete?: (transaction: TransactionViewModel) => void;
}

export function TransactionItem({
  transaction,
  onDelete,
}: TransactionItemProps) {
  const isAmountHidden = usePrivacyDisplayStore((state) => state.isAmountHidden);
  const amount =
    transaction.type === 'expense'
      ? -transaction.amount
      : transaction.type === 'income'
        ? transaction.amount
        : transaction.amount;

  return (
    <article className="transaction-item">
      <span className={`transaction-item__icon is-${transaction.type}`}>
        {transaction.icon}
      </span>
      <div className="transaction-item__content">
        <strong>{transaction.title}</strong>
        {transaction.type === 'transfer' ? (
          <p>
            {transaction.accountName}
            {transaction.toAccountName && ` → ${transaction.toAccountName}`}
          </p>
        ) : (
          <p>
            {transaction.categoryName}
            {' · '}
            {transaction.accountName}
          </p>
        )}
      </div>
      <strong className={`transaction-item__amount is-${transaction.type}`}>
        {formatSensitiveMoney(amount, 'zh-TW', isAmountHidden, {
          amountSign: transaction.type === 'expense'
            ? 'negative'
            : transaction.type === 'income'
              ? 'positive'
              : undefined,
        })}
      </strong>
      {onDelete && (
        <button
          aria-label={`刪除交易：${transaction.title}`}
          className="transaction-item__delete"
          onClick={() => onDelete(transaction)}
          type="button"
        >
          刪除
        </button>
      )}
    </article>
  );
}
