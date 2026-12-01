import type { TransactionListResponseDto } from '../../../../api/dashboard-v4/dto/transactionDto';
import type { MockTransaction } from './transactionsMock';
import type {
  TransactionApiItemDto,
  TransactionApiSummaryDto,
  TransactionDateGroupViewModel,
  TransactionSummaryViewModel,
  TransactionViewModel,
  TransactionViewModelType,
} from './types';

const WEEKDAY_LABELS = ['日', '一', '二', '三', '四', '五', '六'] as const;

function formatDateLabel(date: string): string {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  const weekday = WEEKDAY_LABELS[parsed.getDay()];

  return `${parsed.getFullYear()}年${parsed.getMonth() + 1}月${parsed.getDate()}日（週${weekday}）`;
}

function mapApiType(type: TransactionApiItemDto['transactionType']):
  TransactionViewModelType {
  switch (type) {
    case 'Income':
      return 'income';
    case 'Expense':
      return 'expense';
    case 'Transfer':
      return 'transfer';
  }
}

export function mapTransactionApiItem(
  dto: TransactionApiItemDto,
): TransactionViewModel {
  const type = mapApiType(dto.transactionType);
  const title = dto.note?.trim();

  return {
    id: dto.id,
    date: dto.transactionDate,
    dateLabel: formatDateLabel(dto.transactionDate),
    title: title || (type === 'income'
      ? '收入'
      : type === 'expense'
        ? '支出'
        : '轉帳'),
    accountName: dto.accountName?.trim() || null,
    toAccountName:
      type === 'transfer' ? dto.toAccountName?.trim() || null : null,
    categoryName: dto.categoryName?.trim() || null,
    type,
    amount: dto.amount,
    icon: type === 'income'
      ? '↗'
      : type === 'expense'
        ? '↘'
        : '⇄',
  };
}

export function mapMockTransaction(
  transaction: MockTransaction,
): TransactionViewModel {
  return {
    id: transaction.id,
    date: transaction.date,
    dateLabel: transaction.dateLabel,
    title: transaction.title,
    accountName: transaction.accountName,
    toAccountName: null,
    categoryName: transaction.categoryName,
    type: transaction.type,
    amount: transaction.amount,
    icon: transaction.icon,
  };
}

export function mapTransactionDateGroups(
  transactions: TransactionViewModel[],
): TransactionDateGroupViewModel[] {
  const groups = new Map<string, TransactionViewModel[]>();

  for (const transaction of transactions) {
    const group = groups.get(transaction.date) ?? [];
    group.push(transaction);
    groups.set(transaction.date, group);
  }

  return Array.from(groups.entries()).map(([date, items]) => ({
    date,
    dateLabel: items[0]?.dateLabel ?? date,
    netAmount: items.reduce((total, transaction) => {
      if (transaction.type === 'income') return total + transaction.amount;
      if (transaction.type === 'expense') return total - transaction.amount;
      return total;
    }, 0),
    transactions: items,
  }));
}

export function mapTransactionSummary(
  income: number,
  expense: number,
): TransactionSummaryViewModel {
  return {
    income,
    expense,
    net: income - expense,
  };
}

export function mapTransactionApiSummary(
  dto: TransactionApiSummaryDto,
): TransactionSummaryViewModel {
  return mapTransactionSummary(dto.totalIncome, dto.totalExpense);
}

export interface TransactionListViewModel {
  transactions: TransactionViewModel[];
  summary: TransactionSummaryViewModel;
}

/**
 * GET /api/transactions 回應 -> ViewModel。
 * summary 直接使用 API 的 totalIncome / totalExpense（符合 filter 的全部資料）。
 * 不使用 totalCount / page / pageSize：後端目前未回傳這三個欄位。
 */
export function mapTransactionListResponse(
  dto: TransactionListResponseDto,
): TransactionListViewModel {
  return {
    transactions: (dto.items ?? []).map(mapTransactionApiItem),
    summary: mapTransactionApiSummary({
      totalIncome: dto.totalIncome,
      totalExpense: dto.totalExpense,
    }),
  };
}

