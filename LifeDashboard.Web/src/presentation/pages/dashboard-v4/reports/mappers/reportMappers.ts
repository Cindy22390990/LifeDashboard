import type {
  MonthlyReportCategoryDto,
  MonthlyReportDailyExpenseDto,
  MonthlyReportDto,
} from '../../../../../api/dashboard-v4/dto/monthlyReportDto';
import { formatCurrency } from '../../../../../i18n/formatters';
import type { AccountBalanceTrendDto } from '../../../../../api/dashboard-v4/dto/accountBalanceTrendDto';
import type { ReportRangeType } from '../constants/reportPeriods';
import {
  getDailyExpenseBarWidth,
  getExpensePercentage,
  getIncomeExpenseWidths,
  getMaxDailyExpense,
} from '../utils/reportCalculations';
import {
  formatReportDate,
  formatReportMoney,
  formatReportSavingRate,
  formatReportSummaryTitle,
} from '../utils/reportFormatters';
import type {
  AccountBalanceTrendViewModel,
  CategoryBreakdownViewModel,
  DailyExpenseViewModel,
  IncomeExpenseSummaryViewModel,
} from '../types/reportViewModels';

export function toIncomeExpenseChartData(
  report: MonthlyReportDto,
  rangeType: ReportRangeType,
  period: { year: number; month: number },
  locale: string,
): IncomeExpenseSummaryViewModel {
  const widths = getIncomeExpenseWidths(
    report.totalIncome,
    report.totalExpense,
  );
  return {
    title: formatReportSummaryTitle(rangeType, period),
    metrics: {
      income: formatCurrency(report.totalIncome, locale),
      expense: formatCurrency(report.totalExpense, locale),
      balance: formatCurrency(report.balance, locale),
      savingRate: formatReportSavingRate(report.balance, report.totalIncome),
    },
    comparison: [
      {
        label: '總收入',
        amount: formatCurrency(report.totalIncome, locale),
        barWidth: widths.income,
        type: 'income',
      },
      {
        label: '總支出',
        amount: formatCurrency(report.totalExpense, locale),
        barWidth: widths.expense,
        type: 'expense',
      },
    ],
  };
}

export function toDailyExpenseChartData(
  expenses: readonly MonthlyReportDailyExpenseDto[],
  locale: string,
): DailyExpenseViewModel[] {
  const maxAmount = getMaxDailyExpense(expenses);
  return expenses.map((expense) => ({
    date: expense.date,
    dateLabel: formatReportDate(expense.date, locale),
    amountLabel: formatCurrency(expense.amount, locale),
    barWidth: getDailyExpenseBarWidth(expense.amount, maxAmount),
  }));
}

export function toCategoryBreakdownChartData(
  categories: readonly MonthlyReportCategoryDto[],
  totalExpense: number,
  locale: string,
): CategoryBreakdownViewModel[] {
  return categories.map((category, index) => {
    const percentage = getExpensePercentage(category.expense, totalExpense);
    return {
      id: category.categoryId ?? `${category.categoryName}-${index}`,
      categoryName: category.categoryName,
      expenseLabel: formatCurrency(category.expense, locale),
      percentage,
      percentageLabel: `${percentage}%`,
    };
  });
}

// 趨勢是歷史總資產，因此跟總資產一起隱藏。
export function toAccountBalanceTrendChartData(
  trend: AccountBalanceTrendDto | undefined,
  locale: string,
  privacyMode: boolean,
): AccountBalanceTrendViewModel[] {
  return (trend?.dataPoints ?? []).map((point) => ({
    date: point.date,
    dateLabel: formatReportDate(point.date, locale),
    totalBalance: privacyMode ? 0 : point.totalBalance,
    balanceLabel: formatReportMoney(point.totalBalance, locale, privacyMode),
  }));
}

