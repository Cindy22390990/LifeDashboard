using LifeDashboard.Domain.Entities;

namespace LifeDashboard.Application.Repositories.Interfaces;

public interface IBudgetPlanRepository
{
    Task<IReadOnlyList<BudgetPlan>> GetAllByUserAsync(
        Guid userId,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<BudgetPlan>> GetActiveByUserAsync(
        Guid userId,
        CancellationToken cancellationToken);

    Task<bool> ExistsOverlapAsync(
        Guid userId,
        DateOnly startDate,
        DateOnly endDate,
        Guid? excludingBudgetPlanId,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<BudgetPlan>> GetActiveAsync(
        Guid userId,
        DateOnly asOfDate,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<BudgetPlan>> FindByPeriodAsync(
        Guid userId,
        DateOnly startDate,
        DateOnly endDate,
        CancellationToken cancellationToken);

    Task<IReadOnlyList<BudgetPlan>> GetByPeriodAsync(
        Guid userId,
        DateOnly startDate,
        DateOnly endDate,
        CancellationToken cancellationToken);

    Task<BudgetPlan?> GetByIdAsync(
        Guid id,
        Guid userId,
        CancellationToken cancellationToken);

    Task AddAsync(BudgetPlan budgetPlan, CancellationToken cancellationToken);

    void Remove(BudgetPlan budgetPlan);
}
