export function getExpensePercentage(
  expense: number,
  totalExpense: number,
): number {
  return totalExpense > 0 ? Math.round((expense / totalExpense) * 100) : 0;
}

export function getExpenseCategories<T extends { expense: number }>(
  categories: readonly T[] | undefined,
): T[] {
  return (categories ?? [])
    .filter((category) => category.expense > 0)
    .sort((left, right) => right.expense - left.expense);
}

export function getMaxDailyExpense<T extends { amount: number }>(
  expenses: readonly T[],
): number {
  return expenses.length === 0
    ? 0
    : Math.max(0, ...expenses.map((expense) => expense.amount));
}

export function getDailyExpenseBarWidth(
  amount: number,
  maxAmount: number,
): number {
  return maxAmount > 0 ? (amount / maxAmount) * 100 : 0;
}

export function hasCategoryPercentageData(
  totalExpense: number,
  categories: readonly unknown[],
): boolean {
  return totalExpense > 0 && categories.length > 0;
}

export function getSavingRate(balance: number, totalIncome: number): string {
  return totalIncome > 0
    ? `${((balance / totalIncome) * 100).toFixed(1)}%`
    : '—';
}

export function getIncomeExpenseWidths(
  totalIncome: number,
  totalExpense: number,
): { income: number; expense: number } {
  const max = Math.max(totalIncome, totalExpense);
  return {
    income: max > 0 ? (totalIncome / max) * 100 : 0,
    expense: max > 0 ? (totalExpense / max) * 100 : 0,
  };
}

export function getHasReportData(
  report: {
    totalIncome: number;
    totalExpense: number;
    categories: readonly unknown[];
  }
    | undefined,
): boolean {
  return report !== undefined && (
    report.totalIncome !== 0 ||
    report.totalExpense !== 0 ||
    report.categories.length > 0
  );
}

export interface ReportPeriod {
  year: number;
  month: number;
}

export function getCurrentPeriod(date: Date): ReportPeriod {
  return {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
  };
}
