import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ApiError } from '../../api/dashboardV4/apiError';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type {
  CategoryLimitSuggestionsDto,
  CategoryLimitsReadDto,
  UpdateCategoryLimitsRequestDto,
} from '../../api/dashboard-v4/dto/categoryLimitDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { invalidateBudgetRadarQueries } from './invalidateAfterTransactionWrite';

export function useCategoryLimitsQuery(currentDate: string) {
  return useQuery<CategoryLimitsReadDto, ApiError>({
    queryKey: dashboardV4Keys.budget.categoryLimits(currentDate),
    queryFn: () => dashboardV4Client.getCategoryLimits(currentDate),
  });
}

/** 只在使用者要求時以 refetch 載入。 */
export function useCategoryLimitSuggestionsQuery(currentDate: string) {
  return useQuery<CategoryLimitSuggestionsDto, ApiError>({
    queryKey: dashboardV4Keys.budget.categoryLimitSuggestions(currentDate),
    queryFn: () => dashboardV4Client.getCategoryLimitSuggestions(currentDate),
    enabled: false,
  });
}

export function useUpdateCategoryLimitsMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, UpdateCategoryLimitsRequestDto>({
    mutationFn: (request) => dashboardV4Client.updateCategoryLimits(request),
    onSuccess: () => invalidateBudgetRadarQueries(queryClient),
  });
}
