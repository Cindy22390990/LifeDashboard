import { describe, expect, it } from 'vitest';
import {
  getCurrentPeriod,
  getDailyExpenseBarWidth,
  getExpenseCategories,
  getExpensePercentage,
  getHasReportData,
  getIncomeExpenseWidths,
  getMaxDailyExpense,
  getSavingRate,
} from './reportCalculations';

describe('reportCalculations', () => {
  it('calculates category percentages and handles zero totals', () => {
    expect(getExpensePercentage(400, 800)).toBe(50);
    expect(getExpensePercentage(400, 0)).toBe(0);
  });

  it('filters and sorts expense categories', () => {
    const categories = [
      { categoryId: 'a', categoryName: 'A', bucketType: 1, income: 0, expense: 100, transactionCount: 1 },
      { categoryId: 'b', categoryName: 'B', bucketType: 1, income: 0, expense: 500, transactionCount: 2 },
      { categoryId: 'c', categoryName: 'C', bucketType: 1, income: 0, expense: 0, transactionCount: 0 },
    ];

    expect(getExpenseCategories(categories).map((category) => category.categoryName))
      .toEqual(['B', 'A']);
  });

  it('calculates daily and trend maximums safely', () => {
    expect(getMaxDailyExpense([])).toBe(0);
    expect(getMaxDailyExpense([
      { date: '2026-12-01', amount: 100 },
      { date: '2026-12-02', amount: 300 },
    ])).toBe(300);
    expect(getDailyExpenseBarWidth(150, 300)).toBe(50);
    expect(getDailyExpenseBarWidth(150, 0)).toBe(0);
  });

  it('calculates saving rate and income expense widths', () => {
    expect(getSavingRate(600, 1000)).toBe('60.0%');
    expect(getSavingRate(600, 0)).toBe('—');
    expect(getIncomeExpenseWidths(1000, 400)).toEqual({
      income: 100,
      expense: 40,
    });
  });

  it('detects report data and current periods', () => {
    expect(getHasReportData(undefined)).toBe(false);
    expect(getHasReportData({
      totalIncome: 0,
      totalExpense: 0,
      categories: [],
    })).toBe(false);
    expect(getHasReportData({
      totalIncome: 100,
      totalExpense: 0,
      categories: [],
    })).toBe(true);
    expect(getCurrentPeriod(new Date(2026, 11, 9))).toEqual({
      year: 2026,
      month: 12,
    });
  });
});
