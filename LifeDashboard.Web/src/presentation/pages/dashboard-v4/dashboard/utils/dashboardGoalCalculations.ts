export function calculateGoalProgress(
  currentAmount: number,
  targetAmount: number,
): number {
  if (targetAmount <= 0) {
    return 0;
  }

  return Math.round(
    Math.min(100, Math.max(0, (currentAmount / targetAmount) * 100)),
  );
}
