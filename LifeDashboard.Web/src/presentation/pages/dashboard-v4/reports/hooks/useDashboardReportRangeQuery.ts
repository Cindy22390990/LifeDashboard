import { useQuery } from '@tanstack/react-query';
import { ApiError } from '../../../../../api/dashboardV4/apiError';
import type { MonthlyReportDto } from '../../../../../api/dashboard-v4/dto/monthlyReportDto';
import type { ReportRangeType } from '../constants/reportPeriods';
import { dashboardV4Client } from '../../../../../api/dashboardV4/dashboardV4Client';
import { dashboardV4Keys } from '../../../../../api/queryKeys';

export function useDashboardReportRangeQuery(
  type: ReportRangeType,
  date: string,
) {
  return useQuery<MonthlyReportDto, ApiError>({
    queryKey: dashboardV4Keys.reports.range(type, date),
    queryFn: () => dashboardV4Client.getReportRange(type, date),
  });
}
