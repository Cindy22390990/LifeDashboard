export function getDashboardBudgetUsagePercentage(
  totalLivingBudget: number,
  remainingLivingBudget: number,
): number {
  if (totalLivingBudget <= 0) {
    return 0;
  }

  return Math.min(
    100,
    Math.max(
      0,
      ((totalLivingBudget - remainingLivingBudget) / totalLivingBudget) * 100,
    ),
  );
}
