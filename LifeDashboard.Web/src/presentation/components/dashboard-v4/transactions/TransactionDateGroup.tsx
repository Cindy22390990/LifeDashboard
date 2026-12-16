import type { TransactionDateGroupViewModel } from '../../../pages/dashboard-v4/transactions/types';
import { TransactionItem } from './TransactionItem';
import { formatSensitiveMoney } from '../../../../i18n/formatters';
import { usePrivacyDisplayStore } from '../../../stores/privacyDisplayStore';

interface TransactionDateGroupProps {
  group: TransactionDateGroupViewModel;
  onDelete?: (transaction: TransactionDateGroupViewModel['transactions'][number]) => void;
}

export function TransactionDateGroup({
  group,
  onDelete,
}: TransactionDateGroupProps) {
  const isAmountHidden = usePrivacyDisplayStore((state) => state.isAmountHidden);
  const net = group.netAmount;

  return (
    <section className="transaction-date-group">
      <header>
        <h2>{group.dateLabel}</h2>
        <strong className={net >= 0 ? 'is-positive' : 'is-negative'}>
          淨額 {formatSensitiveMoney(net, 'zh-TW', isAmountHidden, {
            amountSign: net > 0 ? 'positive' : net < 0 ? 'negative' : undefined,
          })}
        </strong>
      </header>
      <div className="transaction-date-group__list">
        {group.transactions.map((transaction) => (
          <TransactionItem
            key={transaction.id}
            onDelete={onDelete}
            transaction={transaction}
          />
        ))}
      </div>
    </section>
  );
}
