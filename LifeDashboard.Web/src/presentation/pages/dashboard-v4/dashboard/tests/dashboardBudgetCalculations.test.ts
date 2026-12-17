import { describe, expect, it } from 'vitest';
import { getDashboardBudgetUsagePercentage } from '../utils/dashboardBudgetCalculations';

describe('getDashboardBudgetUsagePercentage', () => {
  it('calculates usage percentage for a positive budget', () => {
    expect(getDashboardBudgetUsagePercentage(1000, 400)).toBe(60);
  });

  it('returns zero when the budget limit is zero', () => {
    expect(getDashboardBudgetUsagePercentage(0, 0)).toBe(0);
  });

  it('caps usage at the existing 100 percent maximum', () => {
    expect(getDashboardBudgetUsagePercentage(1000, -250)).toBe(100);
  });
});
