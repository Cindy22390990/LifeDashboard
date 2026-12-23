import type { FixedCommitmentSummaryItemDto } from '../../../../../api/dashboard-v4/dto/fixedCommitmentsReadDto';

export interface HomeCalendarDay {
  date: string;
  isCurrentMonth: boolean;
}

// 一律用本地日期（toISOString 在 UTC+8 凌晨會變成前一天）。
export function toDateKey(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function toMonthKey(date: string): string {
  return date.slice(0, 7);
}

function parseDateKey(date: string): Date {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function buildDays(start: Date, count: number, month: string): HomeCalendarDay[] {
  return Array.from({ length: count }, (_, index) => {
    const date = toDateKey(new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate() + index,
    ));
    return { date, isCurrentMonth: toMonthKey(date) === month };
  });
}

function getMonday(date: Date): Date {
  const mondayOffset = (date.getDay() + 6) % 7;
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate() - mondayOffset,
  );
}

/** 週一開頭；只產生需要的週數，不固定 6 列，以節省首屏高度。 */
export function getMonthDays(month: string): HomeCalendarDay[] {
  const firstDay = parseDateKey(`${month}-01`);
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(
    firstDay.getFullYear(),
    firstDay.getMonth() + 1,
    0,
  ).getDate();
  const weeks = Math.ceil((mondayOffset + daysInMonth) / 7);
  return buildDays(getMonday(firstDay), weeks * 7, month);
}

export function getWeekDays(date: string): HomeCalendarDay[] {
  return buildDays(getMonday(parseDateKey(date)), 7, toMonthKey(date));
}

/** 切換月份後的選取日：回到本月選今天，其他月份選 1 號。 */
export function getDateInShiftedMonth(
  date: string,
  offset: number,
  today: string,
): string {
  const current = parseDateKey(date);
  const target = toDateKey(
    new Date(current.getFullYear(), current.getMonth() + offset, 1),
  );
  return toMonthKey(target) === toMonthKey(today) ? today : target;
}

/** 扣款日超過當月天數時（例如 2 月的 31 號）歸到月底；沒設定扣款日的不標記。 */
export function groupFixedCommitmentsByDate(
  month: string,
  items: readonly FixedCommitmentSummaryItemDto[],
): Record<string, FixedCommitmentSummaryItemDto[]> {
  const [year, monthNumber] = month.split('-').map(Number);
  const daysInMonth = new Date(year, monthNumber, 0).getDate();
  const grouped: Record<string, FixedCommitmentSummaryItemDto[]> = {};

  for (const item of items) {
    if (item.dueDay === null) continue;
    const day = Math.min(item.dueDay, daysInMonth);
    const date = `${month}-${String(day).padStart(2, '0')}`;
    (grouped[date] ??= []).push(item);
  }

  return grouped;
}
