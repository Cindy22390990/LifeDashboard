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
  accountId?: string;
  accountName?: string;
  categoryId?: string;
  categoryName?: string;
  toAccountId?: string;
  toAccountName?: string;
}

export interface TransactionApiSummaryDto {
  totalIncome: number;
  totalExpense: number;
}
