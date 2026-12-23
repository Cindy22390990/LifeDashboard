import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { ApiError } from '../../api/dashboardV4/apiError';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type {
  EnableLivingBudgetRequestDto,
  LivingBudgetReadDto,
} from '../../api/dashboard-v4/dto/livingBudgetDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { invalidateBudgetRadarQueries } from './invalidateAfterTransactionWrite';

export function useLivingBudgetQuery(currentDate: string, periodDate: string) {
  return useQuery<LivingBudgetReadDto, ApiError>({
    queryKey: dashboardV4Keys.budget.living(currentDate, periodDate),
    queryFn: () => dashboardV4Client.getLivingBudget(currentDate, periodDate),
  });
}

/** 傳入 null 代表停用生活預算模式。 */
export function useSetLivingBudgetMutation() {
  const queryClient = useQueryClient();

  return useMutation<void, ApiError, EnableLivingBudgetRequestDto | null>({
    mutationFn: (request) =>
      request
        ? dashboardV4Client.enableLivingBudget(request)
        : dashboardV4Client.disableLivingBudget(),
    onSuccess: () =>
      Promise.all([
        invalidateBudgetRadarQueries(queryClient),
        // 發薪日會影響分類的本期使用次數
        queryClient.invalidateQueries({
          queryKey: dashboardV4Keys.categories.all(),
        }),
      ]).then(() => undefined),
  });
}
