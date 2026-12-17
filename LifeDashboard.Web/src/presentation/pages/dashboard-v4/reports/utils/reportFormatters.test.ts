import { describe, expect, it } from 'vitest';
import { REPORT_RANGE_TYPES } from '../constants/reportPeriods';
import {
  formatQueryDate,
  formatReportCsvFilename,
  formatReportEmptyPeriodLabel,
  formatReportRangeLabel,
  formatReportSavingRate,
  formatReportSummaryTitle,
} from './reportFormatters';

describe('reportFormatters', () => {
  it('formats query dates', () => {
    expect(formatQueryDate(new Date(2026, 11, 9))).toBe('2026-12-09');
  });

  it('formats the monthly CSV filename', () => {
    expect(formatReportCsvFilename({ year: 2026, month: 4 }))
      .toBe('monthly-report-2026-04.csv');
  });

  it('formats report percentage and saving rate', () => {
    expect(formatReportSavingRate(600, 1000)).toBe('60.0%');
  });

  it('formats range labels from report constants', () => {
    expect(formatReportRangeLabel(REPORT_RANGE_TYPES.Week)).toBe('本週');
    expect(formatReportRangeLabel(REPORT_RANGE_TYPES.Month)).toBe('本月');
    expect(formatReportRangeLabel(REPORT_RANGE_TYPES.HalfYear)).toBe('近半年');
    expect(formatReportRangeLabel(REPORT_RANGE_TYPES.Year)).toBe('本年');
    expect(formatReportSummaryTitle(REPORT_RANGE_TYPES.Month, {
      year: 2026,
      month: 12,
    })).toBe('2026 年 12 月摘要');
    expect(formatReportSummaryTitle(REPORT_RANGE_TYPES.Week, {
      year: 2026,
      month: 12,
    })).toBe('本週摘要');
    expect(formatReportEmptyPeriodLabel(REPORT_RANGE_TYPES.Month)).toBe('本月');
    expect(formatReportEmptyPeriodLabel(REPORT_RANGE_TYPES.Year)).toBe('本年');
  });
});
