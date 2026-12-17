import { useQuery } from '@tanstack/react-query';
import type { ApiError } from '../../api/dashboardV4/apiError';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { GoalReadDto } from '../../api/dashboard-v4/dto/goalsReadDto';
import { dashboardV4Keys } from '../../api/queryKeys';

export function useGoalsReadQuery() {
  return useQuery<GoalReadDto[], ApiError>({
    queryKey: dashboardV4Keys.plan.goals(),
    queryFn: () => dashboardV4Client.getGoals(),
  });
}
