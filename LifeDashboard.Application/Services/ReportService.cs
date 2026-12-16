using LifeDashboard.Application.Models;
using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Application.Services.Interfaces;

namespace LifeDashboard.Application.Services;

public class ReportService : IReportService
{
    private readonly IReportRepository _reportRepository;

    public ReportService(IReportRepository reportRepository)
    {
        _reportRepository = reportRepository;
    }

    public async Task<MonthlyReportDto> GetMonthlyReportAsync(
        Guid userId,
        int year,
        int month)
    {
        if (year is < 1 or > 9999)
        {
            throw new ArgumentOutOfRangeException(nameof(year));
        }

        if (month is < 1 or > 12)
        {
            throw new ArgumentOutOfRangeException(nameof(month));
        }

        var startDate = new DateOnly(year, month, 1);
        DateOnly? endDateExclusive =
            year == 9999 && month == 12
                ? null
                : startDate.AddMonths(1);

        return await GetReportAsync(
            userId,
            startDate,
            endDateExclusive,
            year,
            month);
    }

    public async Task<MonthlyReportDto> GetReportForRangeAsync(
        Guid userId,
        ReportRangeType rangeType,
        DateOnly date)
    {
        var dateRange = CreateDateRange(rangeType, date);
        return await GetReportAsync(
            userId,
            dateRange.StartDate,
            dateRange.EndDate,
            dateRange.StartDate.Year,
            dateRange.StartDate.Month);
    }

    public static ReportDateRange CreateDateRange(
        ReportRangeType rangeType,
        DateOnly date)
    {
        var monthStart = new DateOnly(date.Year, date.Month, 1);

        return rangeType switch
        {
            ReportRangeType.Week => CreateWeekRange(date),
            ReportRangeType.Month => new ReportDateRange(
                monthStart,
                GetNextMonthStart(monthStart),
                rangeType),
            ReportRangeType.HalfYear => CreateHalfYearRange(monthStart),
            ReportRangeType.Year => CreateYearRange(date.Year),
            _ => throw new ArgumentOutOfRangeException(nameof(rangeType))
        };
    }

    private async Task<MonthlyReportDto> GetReportAsync(
        Guid userId,
        DateOnly startDate,
        DateOnly? endDateExclusive,
        int year,
        int month)
    {
        var totals = await _reportRepository.GetMonthlyTotalsAsync(
            userId,
            startDate,
            endDateExclusive);
        var categories = await _reportRepository.GetCategoryBreakdownAsync(
            userId,
            startDate,
            endDateExclusive);
        var dailyExpenses = await _reportRepository.GetDailyExpenseBreakdownAsync(
            userId,
            startDate,
            endDateExclusive);

        return new MonthlyReportDto
        {
            Year = year,
            Month = month,
            TotalIncome = totals.TotalIncome,
            TotalExpense = totals.TotalExpense,
            Balance = totals.TotalIncome - totals.TotalExpense,
            Categories = categories,
            DailyExpenses = dailyExpenses
        };
    }

    private static ReportDateRange CreateWeekRange(DateOnly date)
    {
        var daysSinceMonday = ((int)date.DayOfWeek + 6) % 7;
        var startDate = date.AddDays(-daysSinceMonday);
        DateOnly? endDateExclusive =
            startDate.DayNumber > DateOnly.MaxValue.DayNumber - 7
                ? null
                : startDate.AddDays(7);

        return new ReportDateRange(
            startDate,
            endDateExclusive,
            ReportRangeType.Week);
    }

    private static ReportDateRange CreateHalfYearRange(DateOnly monthStart)
    {
        if (monthStart.Year == 1 && monthStart.Month <= 5)
        {
            throw new ArgumentOutOfRangeException(
                nameof(monthStart),
                "The six-month range starts before the supported date range.");
        }

        return new ReportDateRange(
            monthStart.AddMonths(-5),
            GetNextMonthStart(monthStart),
            ReportRangeType.HalfYear);
    }

    private static ReportDateRange CreateYearRange(int year)
    {
        var startDate = new DateOnly(year, 1, 1);
        DateOnly? endDateExclusive =
            year == DateOnly.MaxValue.Year
                ? null
                : new DateOnly(year + 1, 1, 1);

        return new ReportDateRange(
            startDate,
            endDateExclusive,
            ReportRangeType.Year);
    }

    private static DateOnly? GetNextMonthStart(DateOnly monthStart)
    {
        return monthStart.Year == DateOnly.MaxValue.Year &&
               monthStart.Month == 12
            ? null
            : monthStart.AddMonths(1);
    }
}
