using LifeDashboard.Application.Models.DTOs;

namespace LifeDashboard.Application.Services.Interfaces;

public interface ICategoryLimitService
{
    Task<CategoryLimitsReadDto> GetAsync(Guid userId, DateOnly currentDate);

    /// <summary>依最近 3 個完整週期的平均支出提供建議，不會修改設定。</summary>
    Task<CategoryLimitSuggestionsDto> GetSuggestionsAsync(Guid userId, DateOnly currentDate);

    /// <summary>只更新傳入的分類；任一項目無效時全部不儲存。</summary>
    Task UpdateAsync(Guid userId, UpdateCategoryLimitsDto dto);
}
