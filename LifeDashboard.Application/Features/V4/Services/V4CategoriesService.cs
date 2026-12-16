using LifeDashboard.Application.Features.V4.Dtos;
using LifeDashboard.Application.Features.V4.Interfaces;
using LifeDashboard.Application.Services.Interfaces;

namespace LifeDashboard.Application.Features.V4.Services;

public sealed class V4CategoriesService : IV4CategoriesService
{
    private readonly IV4CategoryReader _reader;
    private readonly ISettingService _settingService;

    public V4CategoriesService(
        IV4CategoryReader reader,
        ISettingService settingService)
    {
        _reader = reader;
        _settingService = settingService;
    }

    public async Task<IReadOnlyList<CategoryReadDto>> GetCategoriesAsync(
        Guid userId,
        CancellationToken cancellationToken)
    {
        var setting = await _settingService.GetSettingAsync(userId);
        var period = GetBudgetPeriod(
            DateOnly.FromDateTime(DateTime.UtcNow),
            setting.Payday);
        var projection = await _reader.GetCategoriesAsync(
            userId,
            period.StartDate,
            period.EndDate,
            cancellationToken);

        return projection
            .Select(category => new CategoryReadDto(
                category.Id,
                category.Name,
                category.Icon,
                category.BucketType,
                category.SupportsExpense,
                category.SupportsIncome,
                category.CreatedAt,
                category.UsageCount))
            .ToArray();
    }

    private static BudgetPeriod GetBudgetPeriod(DateOnly currentDate, int payday)
    {
        var currentMonthPayday = GetPaydayDate(
            currentDate.Year,
            currentDate.Month,
            payday);

        var startDate = currentDate >= currentMonthPayday
            ? currentMonthPayday
            : GetPaydayDate(
                currentDate.AddMonths(-1).Year,
                currentDate.AddMonths(-1).Month,
                payday);

        var nextMonth = startDate.AddMonths(1);
        var nextPayday = GetPaydayDate(
            nextMonth.Year,
            nextMonth.Month,
            payday);

        return new BudgetPeriod(startDate, nextPayday.AddDays(-1));
    }

    private static DateOnly GetPaydayDate(int year, int month, int payday)
    {
        var day = Math.Min(payday, DateTime.DaysInMonth(year, month));
        return new DateOnly(year, month, day);
    }

    private sealed record BudgetPeriod(DateOnly StartDate, DateOnly EndDate);
}
