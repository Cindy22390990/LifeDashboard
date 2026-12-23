using LifeDashboard.Application.Models.DTOs;

namespace LifeDashboard.Application.Services.Interfaces;

public interface ILivingBudgetService
{
    /// <param name="currentDate">使用者的今天。</param>
    /// <param name="periodDate">要檢視的週期內任一天。</param>
    Task<LivingBudgetReadDto> GetAsync(Guid userId, DateOnly currentDate, DateOnly periodDate);
    Task EnableAsync(Guid userId, EnableLivingBudgetDto dto);
    Task DisableAsync(Guid userId);
}
