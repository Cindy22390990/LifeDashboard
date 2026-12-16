export interface TransactionReadDto {
  id: string;
  note: string | null;
  amount: number;
  transactionType: 'Expense' | 'Income' | 'Transfer';
  transactionDate: string;
  accountId?: string | null;
  accountName?: string | null;
  categoryId?: string | null;
  categoryName?: string | null;
  toAccountId?: string | null;
  toAccountName?: string | null;
}

export type TransactionItemDto = TransactionReadDto;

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
  totalIncome: number;
  totalExpense: number;
  items: TransactionReadDto[];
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
