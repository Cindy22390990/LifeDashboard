import { useQuery } from '@tanstack/react-query';
import type { ApiError } from '../../api/dashboardV4/apiError';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { dashboardV4Keys } from '../../api/queryKeys';
import type { RadarStateDto } from '../../domain/budgetRadar';

export function useBudgetRadarReadQuery(currentDate: string) {
  return useQuery<RadarStateDto, ApiError>({
    queryKey: dashboardV4Keys.budget.radar(currentDate),
    queryFn: () => dashboardV4Client.getBudgetRadar(currentDate),
  });
}
