import { describe, expect, it } from 'vitest';
import {
  getDateInShiftedMonth,
  getMonthDays,
  getWeekDays,
  groupFixedCommitmentsByDate,
} from '../utils/homeCalendar';

describe('homeCalendar', () => {
  it('builds only the weeks a month needs, starting on Monday', () => {
    const november = getMonthDays('2026-11');
    expect(november).toHaveLength(42);
    expect(november[0]).toEqual({ date: '2026-10-26', isCurrentMonth: false });

    const february = getMonthDays('2027-02');
    expect(february).toHaveLength(28);
    expect(february[0].date).toBe('2027-02-01');
  });

  it('builds a week that crosses months', () => {
    expect(getWeekDays('2026-12-02').map((day) => day.date)).toEqual([
      '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03',
      '2026-12-04', '2026-12-05', '2026-12-06',
    ]);
  });

  it('selects today when returning to the current month, otherwise the 1st', () => {
    expect(getDateInShiftedMonth('2026-12-23', 1, '2026-12-23')).toBe('2027-01-01');
    expect(getDateInShiftedMonth('2027-01-01', -1, '2026-12-23')).toBe('2026-12-23');
  });

  it('clamps due days to the month end and skips items without a due day', () => {
    const rent = { id: 'rent', name: '房租', amount: 12000, dueDay: 31 };
    const other = { id: 'other', name: '其他', amount: 100, dueDay: null };
    expect(groupFixedCommitmentsByDate('2027-02', [rent, other]))
      .toEqual({ '2027-02-28': [rent] });
  });
});
