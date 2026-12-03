export interface TransactionItemDto {
  id: string;
  note: string | null;
  amount: number;
  transactionType: 'Expense' | 'Income' | 'Transfer';
  transactionDate: string;
  accountId?: string;
  accountName?: string;
  categoryId?: string;
  categoryName?: string;
  toAccountId?: string;
  toAccountName?: string;
}

export interface TransactionListFilter {
  accountId?: string;
  year?: number;
  month?: number;
  date?: string;
  keyword?: string;
  type?: 'Expense' | 'Income' | 'Transfer';
  page?: number;
  pageSize?: number;
}

export interface TransactionListResponseDto {
  totalCount: number;
  page: number;
  pageSize: number;
  totalIncome: number;
  totalExpense: number;
  items: TransactionItemDto[];
}

export type CreateTransactionType = 'Expense' | 'Income' | 'Transfer';

/** POST /api/transactions */
export interface CreateTransactionRequest {
  accountId: string;
  toAccountId?: string | null;
  categoryId?: string | null;
  amount: number;
  transactionType: CreateTransactionType;
  /** yyyy-MM-dd */
  transactionDate: string;
  note?: string | null;
}

export interface QuickCreateTransactionRequest {
  amount: number;
  note: string | null;
  transactionType: number;
}
