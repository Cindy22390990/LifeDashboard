import { useQuery } from '@tanstack/react-query';
import { ApiError } from '../../api/dashboardV4/apiError';
import type { MonthlyReportDto } from '../../api/dashboard-v4/dto/monthlyReportDto';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { dashboardV4Keys } from '../../api/queryKeys';

export function useDashboardMonthlyReportQuery(year: number, month: number) {
  return useQuery<MonthlyReportDto, ApiError>({
    queryKey: dashboardV4Keys.reports.monthly(year, month),
    queryFn: () => dashboardV4Client.getMonthlyReport(year, month),
  });
}
