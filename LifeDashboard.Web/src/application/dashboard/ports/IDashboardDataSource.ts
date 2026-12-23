import type {
  CalendarDayDetailViewModel,
  CalendarMonthViewModel,
} from '../models/DashboardViewModel';
import type { DashboardFetchOptions } from './DashboardFetchOptions';

export interface IDashboardDataSource {
  getCalendarDayDetail(
    date: string,
    options?: DashboardFetchOptions,
  ): Promise<CalendarDayDetailViewModel>;
  getCalendarMonthSummary(
    year: number,
    month: number,
    options?: DashboardFetchOptions,
  ): Promise<CalendarMonthViewModel>;
}
