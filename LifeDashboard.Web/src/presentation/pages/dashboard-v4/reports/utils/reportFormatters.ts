import {
  formatDate,
  formatSensitiveMoney,
} from '../../../../../i18n/formatters';
import type { ReportRangeType } from '../constants/reportPeriods';
import { getSavingRate } from './reportCalculations';
import { REPORT_PERIODS, REPORT_RANGE_TYPES } from '../constants/reportPeriods';

export function formatQueryDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function formatReportMoney(
  value: number,
  locale: string,
  privacyMode: boolean,
): string {
  return formatSensitiveMoney(value, locale, privacyMode);
}

export function formatReportDate(
  value: string | Date,
  locale: string,
): string {
  return formatDate(value, locale, {
    month: 'short',
    day: 'numeric',
  });
}

export function formatReportSavingRate(
  balance: number,
  totalIncome: number,
): string {
  return getSavingRate(balance, totalIncome);
}

export function formatReportRangeLabel(rangeType: ReportRangeType): string {
  return REPORT_PERIODS.find((period) => period.type === rangeType)?.label
    ?? '報表';
}

export function formatReportSummaryTitle(
  rangeType: ReportRangeType,
  period: { year: number; month: number },
): string {
  return rangeType === REPORT_RANGE_TYPES.Month
    ? `${period.year} 年 ${period.month} 月摘要`
    : `${formatReportRangeLabel(rangeType)}摘要`;
}

export function formatReportEmptyPeriodLabel(
  rangeType: ReportRangeType,
): string {
  return rangeType === REPORT_RANGE_TYPES.Month
    ? REPORT_PERIODS.find((period) => period.type === REPORT_RANGE_TYPES.Month)?.label ?? '本月'
    : formatReportRangeLabel(rangeType);
}

export function formatReportCsvFilename(report: {
  year: number;
  month: number;
}): string {
  return `monthly-report-${report.year}-${String(report.month).padStart(2, '0')}.csv`;
}
