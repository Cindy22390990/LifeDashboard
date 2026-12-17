import type { ReportRangeType } from '../constants/reportPeriods';
export type { ReportRangeType } from '../constants/reportPeriods';

export interface ReportRangeOption {
  type: ReportRangeType;
  label: string;
}

export interface IncomeExpenseSummaryViewModel {
  title: string;
  metrics: {
    income: string;
    expense: string;
    balance: string;
    savingRate: string;
  };
  comparison: {
    label: string;
    amount: string;
    barWidth: number;
    type: 'income' | 'expense';
  }[];
}

export interface DailyExpenseViewModel {
  date: string;
  dateLabel: string;
  amountLabel: string;
  barWidth: number;
}

export interface CategoryBreakdownViewModel {
  id: string;
  categoryName: string;
  expenseLabel: string;
  percentage: number;
  percentageLabel: string;
}

export interface AccountBalanceTrendViewModel {
  date: string;
  dateLabel: string;
  totalBalance: number;
  balanceLabel: string;
}
