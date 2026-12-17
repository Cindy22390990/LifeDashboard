import { useQuery } from '@tanstack/react-query';
import type { DashboardSummaryDto } from '../../api/dashboard-v4/dto/dashboardSummaryDto';
import { ApiError } from '../../api/dashboardV4/apiError';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { dashboardV4Keys } from '../../api/queryKeys';
import {
  mapV4DashboardSummary,
  type V4DashboardSummaryViewModel,
} from '../../mappers/dashboardV4';

export function useDashboardSummaryQuery() {
  return useQuery<DashboardSummaryDto, ApiError, V4DashboardSummaryViewModel>({
    queryKey: dashboardV4Keys.dashboard.summary(),
    queryFn: () => dashboardV4Client.getDashboardSummary(),
    select: mapV4DashboardSummary,
  });
}
