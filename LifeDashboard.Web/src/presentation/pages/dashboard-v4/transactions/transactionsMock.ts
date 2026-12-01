export type MockTransactionType = 'income' | 'expense' | 'transfer';
import type { TransactionApiSummaryDto } from './types';

export interface MockTransaction {
  id: string;
  date: string;
  dateLabel: string;
  title: string;
  accountName: string;
  categoryName: string;
  type: MockTransactionType;
  amount: number;
  icon: string;
}

export const transactionMockSummary: TransactionApiSummaryDto = {
  totalIncome: 45000,
  totalExpense: 12450,
};

export const transactionMockAccounts = [
  '全部帳戶',
  '華南銀行',
  '國泰',
  '食物 / 現金',
] as const;

export const transactionMockData: MockTransaction[] = [
  {
    id: 'txn-001',
    date: '2026-11-26',
    dateLabel: '2026年11月26日（週四）',
    title: '薪資入帳',
    accountName: '華南銀行',
    categoryName: '收入',
    type: 'income',
    amount: 500,
    icon: '↗',
  },
  {
    id: 'txn-002',
    date: '2026-11-26',
    dateLabel: '2026年11月26日（週四）',
    title: '超市採買',
    accountName: '華南銀行',
    categoryName: '購物',
    type: 'expense',
    amount: 100,
    icon: '↘',
  },
  {
    id: 'txn-003',
    date: '2026-11-25',
    dateLabel: '2026年11月25日（週三）',
    title: '午餐',
    accountName: '華南銀行',
    categoryName: '餐飲',
    type: 'income',
    amount: 300,
    icon: '↗',
  },
  {
    id: 'txn-004',
    date: '2026-11-25',
    dateLabel: '2026年11月25日（週三）',
    title: '咖啡',
    accountName: '國泰',
    categoryName: '餐飲',
    type: 'expense',
    amount: 180,
    icon: '↘',
  },
  {
    id: 'txn-005',
    date: '2026-11-24',
    dateLabel: '2026年11月24日（週二）',
    title: '轉帳至儲蓄',
    accountName: '華南銀行',
    categoryName: '轉帳',
    type: 'transfer',
    amount: 5000,
    icon: '⇄',
  },
  {
    id: 'txn-006',
    date: '2026-11-23',
    dateLabel: '2026年11月23日（週一）',
    title: '計程車',
    accountName: '國泰',
    categoryName: '交通',
    type: 'expense',
    amount: 420,
    icon: '↘',
  },
];
