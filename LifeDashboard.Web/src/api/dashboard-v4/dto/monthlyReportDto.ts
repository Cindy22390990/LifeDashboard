export interface MonthlyReportCategoryDto {
  categoryId: string | null;
  categoryName: string;
  bucketType: string | number | null;
  income: number;
  expense: number;
  transactionCount: number;
}

export interface MonthlyReportDailyExpenseDto {
  date: string;
  amount: number;
}

export interface MonthlyReportDto {
  year: number;
  month: number;
  totalIncome: number;
  totalExpense: number;
  balance: number;
  categories: MonthlyReportCategoryDto[];
  dailyExpenses: MonthlyReportDailyExpenseDto[];
}
