import { useQuery } from '@tanstack/react-query';
import { ApiError } from '../../../../../api/dashboardV4/apiError';
import type { AccountBalanceTrendDto } from '../../../../../api/dashboard-v4/dto/accountBalanceTrendDto';
import type { ReportRangeType } from '../constants/reportPeriods';
import { dashboardV4Client } from '../../../../../api/dashboardV4/dashboardV4Client';
import { dashboardV4Keys } from '../../../../../api/queryKeys';

export function useAccountBalanceTrendQuery(
  type: ReportRangeType,
  date: string,
) {
  return useQuery<AccountBalanceTrendDto, ApiError>({
    queryKey: dashboardV4Keys.reports.accountBalanceTrend(type, date),
    queryFn: () => dashboardV4Client.getAccountBalanceTrend(type, date),
  });
}
