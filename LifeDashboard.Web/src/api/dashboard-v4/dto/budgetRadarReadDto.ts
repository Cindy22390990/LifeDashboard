export interface BudgetRadarFixedCommitmentDto {
  id: string;
  name: string;
  monthlyAmount: number;
  startMonth: string;
  endMonth: string | null;
}

export interface BudgetRadarReadDto {
  dailySafeLimit: number;
  todaySpent: number;
  todayRemaining: number;
  remainingDays: number;
  totalLivingBudget: number;
  remainingLivingBudget: number;
  uncategorizedExpenseAmount: number;
  asOfDate: string;
  periodStartDate: string;
  periodEndDate: string;
  recordedIncome: number;
  fixedCommitmentTotal: number;
  activeFixedCommitments: BudgetRadarFixedCommitmentDto[];
  periodLivingExpense: number;
  uncategorizedExpenseCount: number;
  goalPurchaseExpenseTotal: number | null;
  goalPurchaseCount: number | null;
}
