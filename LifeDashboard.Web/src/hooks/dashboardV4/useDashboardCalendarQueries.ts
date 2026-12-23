import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { dashboardV4Keys } from '../../api/queryKeys';
import type {
  CalendarDayDetailViewModel,
  CalendarMonthViewModel,
} from '../../application/dashboard/models/DashboardViewModel';
import { apiDashboardDataSource } from '../../infrastructure/dashboard/api/ApiDashboardDataSource';

/** month：'yyyy-MM' */
export function useDashboardCalendarMonthQuery(month: string) {
  return useQuery<CalendarMonthViewModel, Error>({
    queryKey: dashboardV4Keys.dashboard.calendarMonth(month),
    queryFn: ({ signal }) => {
      const [year, monthNumber] = month.split('-').map(Number);
      return apiDashboardDataSource.getCalendarMonthSummary(
        year,
        monthNumber,
        { signal },
      );
    },
    // 資料以日期為 key，切換月份時沿用舊資料不會標錯日子，只避免版面閃動。
    placeholderData: keepPreviousData,
  });
}

/** date：'yyyy-MM-dd' */
export function useDashboardCalendarDayQuery(date: string) {
  return useQuery<CalendarDayDetailViewModel, Error>({
    queryKey: dashboardV4Keys.dashboard.calendarDay(date),
    queryFn: ({ signal }) =>
      apiDashboardDataSource.getCalendarDayDetail(date, { signal }),
  });
}
