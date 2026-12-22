import type { BudgetRadarReadDto } from '../api/dashboard-v4/dto/budgetRadarReadDto';
import type { BudgetRadarViewModel } from '../domain/budgetRadar';

export function mapBudgetRadarReadDto(
  dto: BudgetRadarReadDto,
): BudgetRadarViewModel {
  return {
    dailySafeLimit: dto.dailySafeLimit,
    todaySpent: dto.todaySpent,
    todayRemaining: dto.todayRemaining,
    remainingDays: dto.remainingDays,
    totalLivingBudget: dto.totalLivingBudget,
    remainingLivingBudget: dto.remainingLivingBudget,
    uncategorizedExpenseAmount: dto.uncategorizedExpenseAmount,
    asOfDate: dto.asOfDate,
    periodStartDate: dto.periodStartDate,
    periodEndDate: dto.periodEndDate,
    recordedIncome: dto.recordedIncome,
    fixedCommitmentTotal: dto.fixedCommitmentTotal,
    activeFixedCommitments: dto.activeFixedCommitments.map((commitment) => ({
      id: commitment.id,
      name: commitment.name,
      monthlyAmount: commitment.monthlyAmount,
      startMonth: commitment.startMonth,
      endMonth: commitment.endMonth,
    })),
    periodLivingExpense: dto.periodLivingExpense,
    uncategorizedExpenseCount: dto.uncategorizedExpenseCount,
    goalPurchaseExpenseTotal: dto.goalPurchaseExpenseTotal,
    goalPurchaseCount: dto.goalPurchaseCount,
  };
}
