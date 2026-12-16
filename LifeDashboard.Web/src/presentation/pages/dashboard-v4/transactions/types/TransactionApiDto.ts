export type TransactionApiType =
  | 'Expense'
  | 'Income'
  | 'Transfer';

export interface TransactionApiItemDto {
  id: string;
  note: string | null;
  amount: number;
  transactionType: TransactionApiType;
  transactionDate: string;
  accountId?: string | null;
  accountName?: string | null;
  categoryId?: string | null;
  categoryName?: string | null;
  toAccountId?: string | null;
  toAccountName?: string | null;
}

export interface TransactionApiSummaryDto {
  totalIncome: number;
  totalExpense: number;
}
