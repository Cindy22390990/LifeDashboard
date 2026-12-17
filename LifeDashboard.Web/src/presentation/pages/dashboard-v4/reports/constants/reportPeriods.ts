export const REPORT_RANGE_TYPES = {
  Week: 'Week',
  Month: 'Month',
  HalfYear: 'HalfYear',
  Year: 'Year',
} as const;

export type ReportRangeType =
  (typeof REPORT_RANGE_TYPES)[keyof typeof REPORT_RANGE_TYPES];

export const REPORT_PERIODS: readonly {
  type: ReportRangeType;
  label: string;
}[] = [
  { type: REPORT_RANGE_TYPES.Week, label: '本週' },
  { type: REPORT_RANGE_TYPES.Month, label: '本月' },
  { type: REPORT_RANGE_TYPES.HalfYear, label: '近半年' },
  { type: REPORT_RANGE_TYPES.Year, label: '本年' },
];
