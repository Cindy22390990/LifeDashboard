export type TransactionViewModelType =
  | 'income'
  | 'expense'
  | 'transfer';

export interface TransactionViewModel {
  id: string;
  date: string;
  dateLabel: string;
  title: string;
  accountName: string | null;
  /** 轉帳目的帳戶；非轉帳為 null。 */
  toAccountName: string | null;
  categoryName: string | null;
  type: TransactionViewModelType;
  amount: number;
  icon: string;
}

export interface TransactionDateGroupViewModel {
  date: string;
  dateLabel: string;
  netAmount: number;
  transactions: TransactionViewModel[];
}

export interface TransactionSummaryViewModel {
  income: number;
  expense: number;
  net: number;
}

export type TransactionFilterViewModel =
  | 'all'
  | 'income'
  | 'expense';

export interface TransactionFilterStateViewModel {
  query: string;
  selectedMonth: string;
  account: string;
  type: 'all' | 'income' | 'expense';
}
