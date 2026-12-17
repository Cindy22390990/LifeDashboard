import { describe, expect, it } from 'vitest';
import type { MonthlyReportDto } from '../../../../../api/dashboard-v4/dto/monthlyReportDto';
import { REPORT_RANGE_TYPES } from '../constants/reportPeriods';
import {
  formatReportDate,
  formatReportMoney,
} from '../utils/reportFormatters';
import {
  toAccountBalanceTrendChartData,
  toCategoryBreakdownChartData,
  toDailyExpenseChartData,
  toIncomeExpenseChartData,
} from './reportMappers';

const report: MonthlyReportDto = {
  year: 2026,
  month: 12,
  totalIncome: 1000,
  totalExpense: 400,
  balance: 600,
  categories: [{
    categoryId: 'food',
    categoryName: 'Food',
    bucketType: 1,
    income: 0,
    expense: 200,
    transactionCount: 1,
  }],
  dailyExpenses: [
    { date: '2026-12-01', amount: 100 },
    { date: '2026-12-02', amount: 200 },
  ],
};

describe('reportMappers', () => {
  it('maps income and expense summary data', () => {
    const mapped = toIncomeExpenseChartData(
      report,
      REPORT_RANGE_TYPES.Month,
      { year: 2026, month: 12 },
      'en',
      false,
    );

    expect(mapped.title).toBe('2026 年 12 月摘要');
    expect(mapped.comparison.map(({ barWidth, type }) => ({ barWidth, type })))
      .toEqual([
        { barWidth: 100, type: 'income' },
        { barWidth: 40, type: 'expense' },
      ]);
    expect(mapped.metrics.income).toBe(formatReportMoney(1000, 'en', false));
  });

  it('maps daily expenses with normalized bar widths', () => {
    const mapped = toDailyExpenseChartData(report.dailyExpenses, 'en', false);
    expect(mapped.map(({ date, barWidth }) => ({ date, barWidth }))).toEqual([
      { date: '2026-12-01', barWidth: 50 },
      { date: '2026-12-02', barWidth: 100 },
    ]);
    expect(mapped[0].dateLabel).toBe(
      formatReportDate('2026-12-01', 'en'),
    );
  });

  it('maps category data for table and percentage cards', () => {
    const mapped = toCategoryBreakdownChartData(
      report.categories,
      400,
      'en',
      false,
    );
    expect(mapped).toEqual([{
      id: 'food',
      categoryName: 'Food',
      expenseLabel: formatReportMoney(200, 'en', false),
      percentage: 50,
      percentageLabel: '50%',
    }]);
  });

  it('maps trend points while keeping chart values private when requested', () => {
    const trend = {
      rangeType: REPORT_RANGE_TYPES.Month,
      startDate: '2026-12-01',
      endDate: '2027-01-01',
      dataPoints: [{ date: '2026-12-01', totalBalance: 1200 }],
    };

    expect(toAccountBalanceTrendChartData(trend, 'en', true)).toEqual([{
      date: '2026-12-01',
      dateLabel: formatReportDate('2026-12-01', 'en'),
      totalBalance: 0,
      balanceLabel: formatReportMoney(1200, 'en', true),
    }]);
  });
});
