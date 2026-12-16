import type { TransactionDateGroupViewModel } from '../../../pages/dashboard-v4/transactions/types';
import { TransactionDateGroup } from './TransactionDateGroup';

interface TransactionListProps {
  groups: TransactionDateGroupViewModel[];
  empty: boolean;
  onDelete?: (transaction: TransactionDateGroupViewModel['transactions'][number]) => void;
}

export function TransactionList({
  groups,
  empty,
  onDelete,
}: TransactionListProps) {
  if (empty) {
    return (
      <section className="transaction-list-empty" role="status">
        <strong>沒有符合條件的交易</strong>
        <p>調整搜尋、帳戶或交易類型後再試一次。</p>
      </section>
    );
  }

  return (
    <section className="transaction-list" aria-label="交易紀錄">
      {groups.map((group) => (
        <TransactionDateGroup
          key={group.date}
          group={group}
          onDelete={onDelete}
        />
      ))}
    </section>
  );
}
