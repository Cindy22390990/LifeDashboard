import type { ReportRangeType } from '../clients/dashboardV4Client';

export interface AccountBalanceTrendPointDto {
  date: string;
  totalBalance: number;
}

export interface AccountBalanceTrendDto {
  rangeType: ReportRangeType;
  startDate: string;
  endDate: string | null;
  dataPoints: AccountBalanceTrendPointDto[];
}
