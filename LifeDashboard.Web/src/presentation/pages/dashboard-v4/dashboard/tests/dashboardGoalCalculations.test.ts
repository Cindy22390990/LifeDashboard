import { describe, expect, it } from 'vitest';
import { calculateGoalProgress } from '../utils/dashboardGoalCalculations';

describe('calculateGoalProgress', () => {
  it('calculates and rounds a normal progress percentage', () => {
    expect(calculateGoalProgress(6500, 10000)).toBe(65);
    expect(calculateGoalProgress(1, 3)).toBe(33);
  });

  it('returns zero for a zero or negative target', () => {
    expect(calculateGoalProgress(100, 0)).toBe(0);
    expect(calculateGoalProgress(100, -1)).toBe(0);
  });

  it('clamps progress to the existing zero-to-one-hundred range', () => {
    expect(calculateGoalProgress(150, 100)).toBe(100);
    expect(calculateGoalProgress(-10, 100)).toBe(0);
  });
});
