import { useQuery } from '@tanstack/react-query';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { ApiError } from '../../api/dashboardV4/apiError';
import type { PreferenceDto } from '../../api/dashboard-v4/dto/preferenceDto';
import { dashboardV4Keys } from '../../api/queryKeys';

export function usePreferenceQuery() {
  return useQuery<PreferenceDto, ApiError>({
    queryKey: dashboardV4Keys.preferences.all(),
    queryFn: () => dashboardV4Client.getPreference(),
  });
}
