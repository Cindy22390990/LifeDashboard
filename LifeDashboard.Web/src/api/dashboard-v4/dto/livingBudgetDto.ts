export interface LivingBudgetReadDto {
  isEnabled: boolean;
  payday: number;
  periodStartDate: string;
  periodEndDate: string;
  isCurrentPeriod: boolean;
  expectedIncome: number | null;
  livingLimit: number | null;
  fixedCommitmentTotal: number;
  spent: number;
  uncategorizedCount: number;
  uncategorizedAmount: number;
  /** 今日相關欄位只在檢視本期且已啟用時有值。 */
  remainingDays: number | null;
  todaySuggested: number | null;
  todaySpent: number | null;
}

export interface EnableLivingBudgetRequestDto {
  payday: number;
  expectedIncome: number;
  livingLimit: number;
}
