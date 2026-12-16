import type { QueryClient } from '@tanstack/react-query';
import { dashboardV4Keys } from '../../api/queryKeys';

export function invalidateAfterAccountWrite(
  queryClient: QueryClient,
): Promise<unknown> {
  return Promise.all([
    queryClient.invalidateQueries({
      queryKey: dashboardV4Keys.accounts.all(),
    }),
    queryClient.invalidateQueries({
      queryKey: dashboardV4Keys.home(),
    }),
    queryClient.invalidateQueries({
      queryKey: dashboardV4Keys.dashboard.summary(),
    }),
    queryClient.invalidateQueries({
      queryKey: dashboardV4Keys.me.assets(),
    }),
    queryClient.invalidateQueries({
      queryKey: dashboardV4Keys.preferences.all(),
    }),
  ]);
}
