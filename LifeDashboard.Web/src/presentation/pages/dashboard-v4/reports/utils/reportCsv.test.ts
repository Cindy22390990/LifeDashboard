import { describe, expect, it } from 'vitest';
import {
  buildMonthlyReportCsv,
  escapeCsvCell,
} from './reportCsv';

describe('reportCsv', () => {
  it('escapes CSV cells', () => {
    expect(escapeCsvCell('Cafe, "food"')).toBe('"Cafe, ""food"""');
  });

  it('builds the monthly report CSV with percentages', () => {
    const csv = buildMonthlyReportCsv({
      year: 2026,
      month: 12,
      totalIncome: 1000,
      totalExpense: 400,
      balance: 600,
      categories: [{
        categoryId: 'food',
        categoryName: '餐飲',
        bucketType: 1,
        income: 0,
        expense: 200,
        transactionCount: 1,
      }],
      dailyExpenses: [],
    }, [{
      categoryId: 'food',
      categoryName: '餐飲',
      bucketType: 1,
      income: 0,
      expense: 200,
      transactionCount: 1,
    }]);

    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('"Year","Month","Total Income","Total Expense","Balance"');
    expect(csv).toContain('"2026","12","1000","400","600"');
    expect(csv).toContain('"餐飲","200","50"');
  });
});
