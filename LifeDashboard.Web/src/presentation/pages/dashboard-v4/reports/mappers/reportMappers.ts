import type {
  MonthlyReportCategoryDto,
  MonthlyReportDailyExpenseDto,
  MonthlyReportDto,
} from '../../../../../api/dashboard-v4/dto/monthlyReportDto';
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
  privacyMode: boolean,
): IncomeExpenseSummaryViewModel {
  const widths = getIncomeExpenseWidths(
    report.totalIncome,
    report.totalExpense,
  );
  return {
    title: formatReportSummaryTitle(rangeType, period),
    metrics: {
      income: formatReportMoney(report.totalIncome, locale, privacyMode),
      expense: formatReportMoney(report.totalExpense, locale, privacyMode),
      balance: formatReportMoney(report.balance, locale, privacyMode),
      savingRate: formatReportSavingRate(report.balance, report.totalIncome),
    },
    comparison: [
      {
        label: '總收入',
        amount: formatReportMoney(report.totalIncome, locale, privacyMode),
        barWidth: widths.income,
        type: 'income',
      },
      {
        label: '總支出',
        amount: formatReportMoney(report.totalExpense, locale, privacyMode),
        barWidth: widths.expense,
        type: 'expense',
      },
    ],
  };
}

export function toDailyExpenseChartData(
  expenses: readonly MonthlyReportDailyExpenseDto[],
  locale: string,
  privacyMode: boolean,
): DailyExpenseViewModel[] {
  const maxAmount = getMaxDailyExpense(expenses);
  return expenses.map((expense) => ({
    date: expense.date,
    dateLabel: formatReportDate(expense.date, locale),
    amountLabel: formatReportMoney(expense.amount, locale, privacyMode),
    barWidth: getDailyExpenseBarWidth(expense.amount, maxAmount),
  }));
}

export function toCategoryBreakdownChartData(
  categories: readonly MonthlyReportCategoryDto[],
  totalExpense: number,
  locale: string,
  privacyMode: boolean,
): CategoryBreakdownViewModel[] {
  return categories.map((category, index) => {
    const percentage = getExpensePercentage(category.expense, totalExpense);
    return {
      id: category.categoryId ?? `${category.categoryName}-${index}`,
      categoryName: category.categoryName,
      expenseLabel: formatReportMoney(category.expense, locale, privacyMode),
      percentage,
      percentageLabel: `${percentage}%`,
    };
  });
}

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

