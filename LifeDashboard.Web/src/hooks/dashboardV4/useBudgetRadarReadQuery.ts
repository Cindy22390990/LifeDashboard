import { useQuery } from '@tanstack/react-query';
import type { ApiError } from '../../api/dashboardV4/apiError';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import { dashboardV4Keys } from '../../api/queryKeys';
import type { BudgetRadarReadDto } from '../../api/dashboard-v4/dto/budgetRadarReadDto';
import { mapBudgetRadarReadDto } from '../../mappers/budgetRadarMapper';
import type { BudgetRadarViewModel } from '../../domain/budgetRadar';

export function useBudgetRadarReadQuery(currentDate: string) {
  return useQuery<BudgetRadarReadDto, ApiError, BudgetRadarViewModel>({
    queryKey: dashboardV4Keys.budget.radar(currentDate),
    queryFn: () => dashboardV4Client.getBudgetRadar(currentDate),
    select: mapBudgetRadarReadDto,
    staleTime: 2 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
}
