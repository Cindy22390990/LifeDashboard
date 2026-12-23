import type { IDashboardDataSource } from '../../../application/dashboard/ports/IDashboardDataSource';
import { DashboardCalendarService } from '../../api/DashboardCalendarService';
import { mapDashboardCalendarDay, mapDashboardCalendarMonth } from '../mappers/calendarMapper';

export const apiDashboardDataSource: IDashboardDataSource = {
  async getCalendarDayDetail(date, options) {
    const response = await DashboardCalendarService.getDayDetail(date, options);
    return mapDashboardCalendarDay(response);
  },
  async getCalendarMonthSummary(year, month, options) {
    const response = await DashboardCalendarService.getMonthSummary(year, month, options);
    return mapDashboardCalendarMonth(response);
  },
};
