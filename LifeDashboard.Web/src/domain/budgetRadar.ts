export interface RadarStateDto {
  dailySafeLimit: number;
  todaySpent: number;
  todayRemaining: number;
  remainingDays: number;
  totalLivingBudget: number;
  remainingLivingBudget: number;
  uncategorizedExpenseAmount: number;
}

export interface BudgetRadarViewModel extends RadarStateDto {
  asOfDate: string;
  periodStartDate: string;
  periodEndDate: string;
  recordedIncome: number;
  fixedCommitmentTotal: number;
  activeFixedCommitments: {
    id: string;
    name: string;
    monthlyAmount: number;
    startMonth: string;
    endMonth: string | null;
  }[];
  periodLivingExpense: number;
  uncategorizedExpenseCount: number;
  goalPurchaseExpenseTotal: number | null;
  goalPurchaseCount: number | null;
}
