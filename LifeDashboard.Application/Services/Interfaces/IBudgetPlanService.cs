using LifeDashboard.Application.Models.DTOs;

namespace LifeDashboard.Application.Services.Interfaces;

public interface IBudgetPlanService
{
    Task<BudgetPlanResponseDto> CreateBudgetPlanAsync(
        Guid userId,
        CreateBudgetPlanRequest request,
        CancellationToken cancellationToken);

    Task<BudgetPlanResponseDto> UpdateBudgetPlanAsync(
        Guid id,
        Guid userId,
        UpdateBudgetPlanRequest request,
        CancellationToken cancellationToken);

    Task DeleteBudgetPlanAsync(
        Guid id,
        Guid userId,
        CancellationToken cancellationToken);

    Task<BudgetPlanResponseDto> GetBudgetPlanByIdAsync(
        Guid id,
        Guid userId,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<BudgetPlanResponseDto>> GetBudgetPlansAsync(
        Guid userId,
        CancellationToken cancellationToken);
}
