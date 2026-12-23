using LifeDashboard.Application.Models.DTOs;
using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Application.Services.Interfaces;

namespace LifeDashboard.Application.Services;

public sealed class CategoryLimitService : ICategoryLimitService
{
    private const int SuggestionPeriods = 3;
    private const decimal SuggestionUnit = 100m;

    private readonly ICategoryRepository _categoryRepository;
    private readonly IBudgetRadarQueryRepository _budgetRadarQueryRepository;
    private readonly ISettingService _settingService;

    public CategoryLimitService(
        ICategoryRepository categoryRepository,
        IBudgetRadarQueryRepository budgetRadarQueryRepository,
        ISettingService settingService)
    {
        _categoryRepository = categoryRepository;
        _budgetRadarQueryRepository = budgetRadarQueryRepository;
        _settingService = settingService;
    }

    public async Task<CategoryLimitsReadDto> GetAsync(Guid userId, DateOnly currentDate)
    {
        var setting = await _settingService.GetSettingAsync(userId);
        var period = BudgetRadarService.GetBudgetPeriod(currentDate, setting.Payday);
        var categories = await _categoryRepository.GetAllAsync(userId);
        var spent = await _budgetRadarQueryRepository.GetExpenseByCategoryAsync(
            userId,
            period.StartDate,
            period.EndDate);

        return new CategoryLimitsReadDto(
            period.StartDate,
            period.EndDate,
            categories
                .Where(category => category.SupportsBudgetLimit)
                .Select(category => new CategoryLimitItemDto(
                    category.Id,
                    category.Name,
                    category.Icon,
                    category.BucketType,
                    category.BudgetLimit,
                    spent.GetValueOrDefault(category.Id)))
                .ToArray());
    }

    public async Task<CategoryLimitSuggestionsDto> GetSuggestionsAsync(
        Guid userId,
        DateOnly currentDate)
    {
        var setting = await _settingService.GetSettingAsync(userId);
        var current = BudgetRadarService.GetBudgetPeriod(currentDate, setting.Payday);
        var firstDate = await _budgetRadarQueryRepository.GetFirstTransactionDateAsync(userId);

        // 第一筆交易所在的週期可能不完整，只計算整段都有紀錄可能的週期。
        var completed = 0;
        var start = current.StartDate;
        while (completed < SuggestionPeriods)
        {
            var previous = BudgetRadarService.GetBudgetPeriod(
                start.AddDays(-1),
                setting.Payday);
            if (firstDate is null || firstDate > previous.StartDate)
            {
                break;
            }

            start = previous.StartDate;
            completed++;
        }

        var end = current.StartDate.AddDays(-1);
        CategoryLimitSuggestionItemDto[] items = [];
        if (completed == SuggestionPeriods)
        {
            var spent = await _budgetRadarQueryRepository.GetExpenseByCategoryAsync(
                userId,
                start,
                end);
            items = (await _categoryRepository.GetAllAsync(userId))
                .Where(category => category.SupportsBudgetLimit
                    && spent.GetValueOrDefault(category.Id) > 0)
                .Select(category =>
                {
                    var average = spent[category.Id] / SuggestionPeriods;
                    return new CategoryLimitSuggestionItemDto(
                        category.Id,
                        decimal.Round(average, 2),
                        Math.Ceiling(average / SuggestionUnit) * SuggestionUnit);
                })
                .ToArray();
        }

        return new CategoryLimitSuggestionsDto(
            completed,
            SuggestionPeriods,
            start,
            end,
            items);
    }

    public async Task UpdateAsync(Guid userId, UpdateCategoryLimitsDto dto)
    {
        var categories = (await _categoryRepository.GetAllAsync(userId))
            .ToDictionary(category => category.Id);

        foreach (var item in dto.Items)
        {
            if (!categories.TryGetValue(item.CategoryId, out var category))
            {
                throw new KeyNotFoundException("找不到指定的分類。");
            }

            category.SetBudgetLimit(item.Limit);
        }

        await _categoryRepository.SaveChangesAsync();
    }
}
