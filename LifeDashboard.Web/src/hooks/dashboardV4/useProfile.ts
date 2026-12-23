import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiError } from '../../api/dashboardV4/apiError';
import { dashboardV4Client } from '../../api/dashboardV4/dashboardV4Client';
import type { SettingDto } from '../../api/dashboard-v4/dto/settingDto';
import { dashboardV4Keys } from '../../api/queryKeys';
import { useAuthStore } from '../../application/stores/authStore';

// 尚無系統設定的使用者第一次改名時使用，與舊版設定頁的初始值相同。
const DEFAULT_SETTING: Omit<SettingDto, 'userName'> = {
  payday: 5,
  living: 50,
  savings: 20,
  investment: 15,
  entertainment: 15,
};

async function getSettingOrNull(): Promise<SettingDto | null> {
  try {
    return await dashboardV4Client.getSetting();
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

/** 顯示用稱呼；尚未設定或載入中時使用登入帳號。 */
export function useDisplayName(): string {
  const username = useAuthStore((state) => state.username);
  const settingQuery = useQuery<SettingDto | null, ApiError>({
    queryKey: dashboardV4Keys.setting(username),
    queryFn: getSettingOrNull,
  });

  return settingQuery.data?.userName || username || '';
}

export function useUpdateDisplayNameMutation() {
  const queryClient = useQueryClient();
  const username = useAuthStore((state) => state.username);

  return useMutation<SettingDto, ApiError, string>({
    mutationFn: async (userName) => {
      // PUT 會覆寫整份設定，先取最新值才不會改到發薪日與分配比例。
      const current = await getSettingOrNull();
      const next = { ...(current ?? DEFAULT_SETTING), userName };
      if (current) {
        await dashboardV4Client.updateSetting(next);
      } else {
        await dashboardV4Client.createSetting(next);
      }
      return next;
    },
    onSuccess: (setting) =>
      queryClient.setQueryData(dashboardV4Keys.setting(username), setting),
  });
}

export function getNameInitial(name: string): string {
  return (Array.from(name)[0] ?? '').toUpperCase();
}
