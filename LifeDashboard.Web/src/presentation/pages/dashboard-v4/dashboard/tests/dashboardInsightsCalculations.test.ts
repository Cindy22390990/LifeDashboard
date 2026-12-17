import { describe, expect, it } from 'vitest';
import {
  getExpenseCategoriesByAmount,
  getLeadingExpenseCategory,
} from '../utils/dashboardInsightsCalculations';

const categories = [
  { categoryName: 'Food', expense: 120 },
  { categoryName: 'Income only', expense: 0 },
  { categoryName: 'Transport', expense: 250 },
  { categoryName: 'Refund', expense: -10 },
];

describe('dashboardInsightsCalculations', () => {
  it('filters non-expense categories and sorts expenses descending', () => {
    expect(getExpenseCategoriesByAmount(categories).map((item) => item.categoryName))
      .toEqual(['Transport', 'Food']);
  });

  it('returns the largest positive expense category', () => {
    expect(getLeadingExpenseCategory(categories)?.categoryName).toBe('Transport');
  });

  it('returns no leading category when there are no positive expenses', () => {
    expect(getLeadingExpenseCategory([
      { categoryName: 'Income only', expense: 0 },
      { categoryName: 'Refund', expense: -10 },
    ])).toBeUndefined();
  });
});
